# Software Catalog

Browse the [category tree](categories.yaml) and [software listings](products). This repository contains public catalog data and contribution tools.

## Contribute

- [Submit a product using the issue form](https://github.com/umutazazi-kontra/software-catalog/issues/new?template=add-product.yml).
- [Read the contribution guide](CONTRIBUTING.md) to add a listing, propose a category or correct a record by pull request.
- Use the [vendor](templates/vendor.yaml) and [product](templates/product.yaml) templates. Include a [longer description](templates/readme.md) when useful.

## Layout

```text
categories.yaml
schema/
  product.schema.json
  vendor.schema.json
products/
  n/
    n8n/
      vendor.yaml
      n8n/
        product.yaml
        readme.md
```

A vendor can have multiple products. Each product belongs to one to three categories. The product record includes dated evidence. Reviewers check the sources before accepting changes.
