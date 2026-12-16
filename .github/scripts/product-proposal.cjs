const fs = require("node:fs");
const assert = require("node:assert/strict");

function https(value) {
  const url = new URL(value);
  assert(
    /^https:\/\/\S+$/.test(value) && !url.username && !url.password,
    "Expected a public HTTPS URL without credentials",
  );
  return url;
}

function identity(value) {
  const url = https(value);
  url.hash = "";
  for (const key of [...url.searchParams.keys()]) {
    if (/^(utm_|fbclid|gclid|mc_)/i.test(key)) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  url.pathname = url.pathname.replace(/\/+$/, "") || "/";
  return url.href;
}

function prepare(issue, yaml) {
  assert(
    !issue.pull_request &&
      issue.state === "open" &&
      issue.title.startsWith("[Product]"),
    "Expected an open product issue",
  );
  const keys = [
    "name",
    "vendorName",
    "vendor",
    "slug",
    "website",
    "categories",
    "short",
    "source",
    "verified",
  ];
  const parts = (issue.body || "").trim().split(/^### /m);
  assert(
    parts.shift() === "" && parts.length === keys.length,
    "Use the Add a product form",
  );
  const values = parts.map((part, i) => {
    const [heading, ...lines] = part.split("\n");
    const value = lines.join("\n").trim();
    assert(
      heading.trim() === keys[i] &&
        value &&
        value !== "_No response_" &&
        !/[\p{Cc}\u2028\u2029]/u.test(value),
      "Invalid field " + keys[i],
    );
    return value;
  });
  const [
    name,
    vendorName,
    vendor,
    slug,
    website,
    categoryList,
    description,
    source,
    verified,
  ] = values;
  assert(
    name.length <= 120 && vendorName.length <= 120 && description.length <= 300,
    "Text too long",
  );
  for (const key of [vendor, slug])
    assert(
      /^[a-z0-9]+(-[a-z0-9]+)*$/.test(key) && key.length <= 100,
      "Invalid slug",
    );
  assert(
    /^\d{4}-\d{2}-\d{2}$/.test(verified) &&
      new Date(verified).toISOString().slice(0, 10) === verified &&
      verified <= new Date().toISOString().slice(0, 10),
    "Invalid verification date",
  );
  https(source);
  const site = identity(website);
  const read = (path) =>
    yaml.parse(fs.readFileSync(path, "utf8"), { maxAliasCount: 0 });
  const known = new Set();
  function visit(nodes) {
    for (const node of nodes) {
      known.add(node.slug);
      visit(node.children || []);
    }
  }
  visit(read("categories.yaml").categories);
  const categories = categoryList.split(",").map((s) => s.trim());
  assert(
    categories.length <= 3 &&
      new Set(categories).size === categories.length &&
      categories.every((c) => known.has(c)),
    "Invalid categories",
  );
  for (const path of fs.readdirSync("products", { recursive: true })) {
    const parts = path.replaceAll("\\", "/").split("/");
    if (parts.at(-1) !== "product.yaml") continue;
    assert(
      parts.at(-2) !== slug &&
        identity(read("products/" + path).website) !== site,
      "Product slug or website already listed",
    );
  }
  const root = "products/" + vendor[0] + "/" + vendor + "/";
  const publisher = root + "vendor.yaml";
  const files = {};
  if (fs.existsSync(publisher))
    assert(read(publisher).name === vendorName, "Vendor name mismatch");
  else files[publisher] = yaml.stringify({ name: vendorName });
  const sources = ["vendorName", "name", "website", "short"].map((field) => ({
    field,
    url: source,
    verified,
  }));
  files[root + slug + "/product.yaml"] = yaml.stringify({
    id: "prod_issue_" + issue.number,
    name,
    website,
    description,
    categories,
    verified,
    sources,
  });
  return files;
}

module.exports = async function propose(api, repo, sha, number, yaml) {
  assert(Number.isSafeInteger(number) && number > 0, "Invalid issue number");
  const head = "submission/issue-" + number;
  const { data: existing } = await api.pulls.list({
    ...repo,
    state: "all",
    head: repo.owner + ":" + head,
  });
  if (existing.length)
    return console.log("Proposal already exists", existing[0].html_url);
  const { data: issue } = await api.issues.get({
    ...repo,
    issue_number: number,
  });
  assert.equal(issue.number, number);
  const files = prepare(issue, yaml);
  const ref = "heads/" + head;
  const { data: refs } = await api.git.listMatchingRefs({ ...repo, ref });
  const branch = refs.find((r) => r.ref === "refs/" + ref);
  const message = "Propose product from issue #" + number;
  const { data: parent } = await api.git.getCommit({
    ...repo,
    commit_sha: sha,
  });
  const tree = Object.entries(files).map(([path, content]) => ({
    path,
    content,
    mode: "100644",
    type: "blob",
  }));
  const { data: next } = await api.git.createTree({
    ...repo,
    base_tree: parent.tree.sha,
    tree,
  });
  if (branch) {
    const { data: old } = await api.git.getCommit({
      ...repo,
      commit_sha: branch.object.sha,
    });
    assert(
      old.parents.length === 1 && old.parents[0].sha === sha,
      "Review existing branch manually",
    );
    assert.equal(old.tree.sha, next.sha, "Unexpected branch changes");
  } else {
    const { data: commit } = await api.git.createCommit({
      ...repo,
      message,
      tree: next.sha,
      parents: [sha],
    });
    await api.git.createRef({ ...repo, ref: "refs/" + ref, sha: commit.sha });
  }
  const { data: pr } = await api.pulls.create({
    ...repo,
    base: "main",
    head,
    draft: true,
    title: "Review product proposal #" + number,
    body:
      "Refs #" +
      number +
      "\n\nVerify the official sources, category fit and rights before merging.",
  });
  console.log(pr.html_url);
};
module.exports.prepare = prepare;
