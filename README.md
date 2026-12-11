# Dr. Soham Maity: static site (GitHub Pages / Jekyll)

This is the **static** version of the site. The database version, with the admin page, lives in `../site-database` and is completely separate.

## What's where

- `_data/profile.yml`: portfolio content (About, Clinic, Research, Languages, Contact)
- `_posts/`: blog posts in Markdown, one file per post. Front matter sets `title`, `summary`, `date`, `tags`, `label` (`sample` or `historical`) and, for historical posts, a `source` block (title, author, year, Internet Archive link)
- `index.html`: home page
- `blog.html`: list of all posts
- `tags.html`: posts grouped by tag
- `_layouts/`, `_includes/`, `assets/css/style.css`: templates and styling
- `_config.yml`: site settings, including `formspree_id` for the contact form

## Contact form (Formspree)

1. Create a free form at https://formspree.io.
2. Copy the form ID, which is the part after `/f/` in the endpoint.
3. Paste it into `_config.yml` as `formspree_id: "yourid"`.

Until you do this, the page shows a notice instead of the form.

## Publish on GitHub Pages

1. Create a GitHub repository and upload the contents of this folder (not the folder itself).
2. In the repository, go to **Settings → Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then save.
3. If the site address will be `https://<user>.github.io/<repo>/`, set `baseurl: "/<repo>"` in `_config.yml`.

GitHub builds the Jekyll site for you, so nothing needs to be installed to publish.

## Adding a post

Add a file to `_posts/` named `YYYY-MM-DD-short-title.md`, copy the front matter from an existing post, and write the text in Markdown.
