---
layout: post
title: "Best classic homoeopathy books"
slug: best-classic-homoeopathy-books
summary: "Sixteen classic English books by the stalwarts of homoeopathy, grouped by subject, each free to read on the Internet Archive."
date: 2026-12-11 16:00:00 +0530
tags: [resources, books, materia-medica, organon, repertory]
---

These are the classic English books by the stalwarts of homoeopathy that students and practitioners return to again and again. They're grouped by subject: philosophy and the Organon, materia medica, repertory, and therapeutics. Each card shows the book's scanned title page; tap it to read a free early edition on the Internet Archive.

This list is for study and history. It isn't medical advice.

{% for group in site.data.books %}
<h2 class="books-cat" id="{{ group.category | slugify }}">{{ group.category }}</h2>
<p class="hint">{{ group.intro }}</p>
<div class="res-grid books-grid">
{%- for b in group.books -%}
  <article class="res-card">
    <div class="res-frame">
      <img src="https://archive.org/download/{{ b.id }}/page/title_w300.jpg" alt="Title page of {{ b.title }}" loading="lazy" width="300" height="420">
    </div>
    <div class="res-body">
      <p class="res-by">{{ b.author }}</p>
      <h3><a class="res-main" href="https://archive.org/details/{{ b.id }}">{{ b.title }}</a></h3>
      <p class="res-desc">{{ b.why }}</p>
      <div class="res-foot">
        <span class="res-size">{{ b.edition }} · read free on the Internet Archive</span>
      </div>
    </div>
  </article>
{%- endfor -%}
</div>
{% endfor %}
