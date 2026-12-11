---
layout: post
title: "Resources from my Internet Archive"
summary: "Journals, case-taking formats and articles I've uploaded to the Internet Archive, free to download."
date: 2026-12-11 15:00:00 +0530
tags: [resources, journals, case-taking]
---

These are the files I've uploaded to my Internet Archive account, [archive.org/details/@sohammaity](https://archive.org/details/@sohammaity). Tap a card to open its page on the Internet Archive, where you'll find other formats and, for the Recorder, single-year PDFs. Use the **Download** button to get the main file directly.

<div class="res-grid">
{% for r in site.data.resources %}
  <article class="res-card">
    <div class="res-frame">
      <img src="https://archive.org/services/img/{{ r.id }}" alt="" loading="lazy" width="180" height="240">
    </div>
    <div class="res-body">
      <p class="res-by">{{ r.author }}</p>
      <h3><a class="res-main" href="https://archive.org/details/{{ r.id }}">{{ r.title }}</a></h3>
      <p class="res-desc">{{ r.description }}</p>
      <div class="res-foot">
        <a class="res-btn" href="https://archive.org/download/{{ r.id }}/{{ r.file | uri_escape }}" aria-label="Download {{ r.title }} ({{ r.file_label }})">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>
          Download
        </a>
        <span class="res-size">{{ r.file_label }}</span>
      </div>
    </div>
  </article>
{% endfor %}
</div>

Large files (the RAR archives) are several gigabytes. On a phone, it's better to open the item page and download single PDFs.
