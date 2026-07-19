'use strict';
const { esc, page, pageHero } = require('../lib/shell');

module.exports = (c) => {
  const g = c.gallery;
  const cats = ['All', ...new Set(g.photos.map((p) => p.tag))];

  const filters = `
  <div style="display:flex;gap:8px;flex-wrap:wrap" data-filters="gallery">
    ${cats.map((k, i) => `<button type="button" data-filter="${esc(k)}" aria-pressed="${i === 0}" style="cursor:pointer;font-size:12px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;padding:10px 18px;border:1px solid ${i === 0 ? '#2BD9CB' : 'rgba(255,255,255,0.15)'};background:${i === 0 ? '#2BD9CB' : 'none'};color:${i === 0 ? '#062421' : '#C9CECC'}">${esc(k)}</button>`).join('')}
  </div>`;

  const body = `
  <section style="position:relative;padding:120px 0 64px;overflow:hidden">
    <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 80% 0%,rgba(0,103,100,0.25),transparent 60%)"></div>
    <div class="wrap" style="position:relative;display:flex;justify-content:space-between;align-items:flex-end;gap:32px;flex-wrap:wrap">
      <div>
        <span style="font-size:13px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#2BD9CB">Experience / Gallery</span>
        <h1 style="margin:16px 0 0;font-family:'Anton',sans-serif;font-size:clamp(52px,7vw,110px);line-height:0.95;text-transform:uppercase">The <span style="color:#2BD9CB">Gallery</span></h1>
      </div>
      ${filters}
    </div>
  </section>
  <section class="wrap" style="padding-bottom:112px">
    <div class="gallery-grid" style="display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:220px;gap:16px" data-filter-target="gallery">
      ${g.photos.map((p) => `
      <div class="ph hov-teal" data-tag="${esc(p.tag)}" style="grid-column:span ${Number(p.w)};grid-row:span ${Number(p.h)};background:repeating-linear-gradient(115deg,#111414 0 16px,#0D0F0F 16px 32px);border-color:rgba(255,255,255,0.07);display:flex;align-items:flex-end;padding:14px;position:relative;overflow:hidden">
        ${p.img && p.img.src
          ? `<img src="${esc(p.img.src)}" alt="${esc(p.img.alt || '')}" loading="lazy" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
             <span style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,11,11,0.45),transparent 45%)"></span>`
          : `<span class="ph-cap" style="font-size:10px">${esc(p.img)}</span>`}
        <span style="position:absolute;top:12px;left:14px;font-size:10px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#2BD9CB">${esc(p.tag)}</span>
      </div>`).join('')}
    </div>
    <p style="margin:40px 0 0;text-align:center;font-size:13px;color:#7A807E">${esc(g.note)}</p>
  </section>`;

  return page({ title: 'Gallery — POINTZERO', description: g.note, active: 'exp', content: c, body });
};
