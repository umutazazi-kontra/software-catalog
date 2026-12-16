# Contribute a listing

Propose changes through a pull request or use the Add a product issue form.

## Add or update a product

1. Search the catalog by canonical URL, product name and Wikidata ID. Update the existing record for corrections.
2. Use `products/<vendor initial>/<vendor>/<product>/product.yaml`. Slugs use lowercase letters, numbers and single hyphens. Keep the product slug globally unique for existing public URLs. Never change an existing ID or slug.
3. Reuse the publisher's [vendor.yaml](templates/vendor.yaml). For a new publisher, put this file directly under its vendor folder. Use a project or community name for independent projects. Include an official vendor website only when verified.
4. Copy [product.yaml](templates/product.yaml). Assign a unique immutable ID starting with `prod_`. Provide the name, official HTTPS website, one to three distinct category slugs from [categories.yaml](categories.yaml), verification date and field evidence. Product and vendor slugs come from the path.
5. Use `description` for a short English summary of at most 300 characters. Add an optional [readme.md](templates/readme.md) alongside the record for a longer description. The site currently displays the overview as text. Keep features in the YAML list.
6. Every claim needs a source URL and ISO verification date. Use evidence field `short` for the summary, `description` for the readme, `vendorName` for a distinct vendor name, `model` for pricing, `repository` for source_code and `logoKey` for an R2 logo. Omit unsupported facts. See the [product schema](schema/product.schema.json) and [vendor schema](schema/vendor.schema.json).
7. Open a pull request. The validation workflow checks your files and a reviewer checks the evidence.

To use a form instead, open **Issues → New issue → Add a product**. Keep the [Product] title prefix. The Product proposal workflow checks new submissions and opens a draft PR for human review. Maintainers can run it manually on main with the issue number for existing or corrected issues. Editing a form does not update an existing PR. Never include credentials or personal contact details.

## Listing policy

Submit a working software product, developer tool or reusable library with a verifiable official site. Omit games, link collections, tutorials, placeholders, duplicate listings and promotional claims. A listing must identify a publisher or community project. Do not copy third-party descriptions or upload raw pages, binaries, or logos to the repository. Only use evidence and media you are allowed to share.

A maintainer checks source terms, identity, duplicates, category fit, current evidence and contributed media rights. Automated checks verify the structure and links within the catalog. They cannot confirm what a source says. A human must review the diff before merging. The public site reads the reviewed catalog after sync.

## Optional attributes

Use arrays for `platforms`, `deployment`, `audience`, `license`, `pricing` and `screenshots`. The search index supports one pricing model and one license group per product. Use the exact values in the facets section of categories.yaml. Supply the SPDX identifier separately in `spdx`. Use `source_code` for a repository URL and `logo` for an approved R2 key. Quote numeric prices. The `legacy_logo` URL field preserves older listings.

## Propose a category

Edit [categories.yaml](categories.yaml). Add a node with an immutable cat_ ID, unique slug, name and status. Nest subcategories under children. Use open for a visible page, tag for a filter or auto for a child that becomes a page at 20 direct listings. Keep the existing URLs. Review promotion when the parent exceeds 200 listings and the tag exceeds 20. A verified Wikidata class can be added to the node's wikidata list. Category membership comes exclusively from product.yaml.
