'use client';

import { useEffect, useMemo, useState } from 'react';
import { categoryLabels, products, type Product, type ProductCategory } from '@/lib/products';
import { company, siteMetadata, siteUrl } from '@/lib/site';

const categoryOrder: Array<'all' | ProductCategory> = ['all', 'suit', 'blazer', 'shirt', 'trousers'];

const categoryCopy: Record<ProductCategory, string> = {
  suit: 'เสื้อผ้าที่วางมาเป็นชุด จบง่ายในวันที่ไม่อยากคิดเยอะ',
  blazer: 'ชั้นนอกที่ช่วยให้เสื้อยืดธรรมดาดูมีน้ำหนักขึ้น',
  shirt: 'เสื้อที่หยิบใส่ได้บ่อย และเข้ากับกางเกงที่มีอยู่แล้ว',
  trousers: 'กางเกงที่ทำให้ทั้งชุดลงตัว โดยไม่ต้องแต่งเยอะ',
};

function formatPrice(price: number) {
  return new Intl.NumberFormat('th-TH').format(price);
}

function nameFor(product: Product) {
  return product.name || product.englishName;
}

function ProductDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div className="dialog-layer" role="presentation" onMouseDown={onClose}>
      <section
        className="product-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-dialog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="dialog-close" type="button" onClick={onClose} aria-label="ปิดรายละเอียดสินค้า">
          ปิด
        </button>
        <div className="dialog-image-wrap">
          <img src={product.image} alt={nameFor(product)} width="900" height="1100" />
        </div>
        <div className="dialog-copy">
          <p className="dialog-category">{product.categoryLabel}</p>
          <h2 id="product-dialog-title">{nameFor(product)}</h2>
          <p className="dialog-description">ดูสีและทรงจากภาพจริงในแคตตาล็อก แล้วคุยกับร้านเพื่อเลือกชิ้นที่เหมาะกับการใส่ของคุณ</p>
          <dl className="detail-list">
            <div><dt>ประเภท</dt><dd>{product.categoryLabel}</dd></div>
            <div><dt>สีที่แสดง</dt><dd>{product.color || 'สอบถามร้าน'}</dd></div>
            <div><dt>ราคา</dt><dd>฿{formatPrice(product.price)}</dd></div>
          </dl>
          <p className="dialog-note">ราคาและรายละเอียดใช้สำหรับเดโมแคตตาล็อก กรุณาสอบถามร้านก่อนสั่งซื้อ</p>
          <div className="dialog-actions">
            <a className="button button-primary" href={`mailto:${company.email}?subject=${encodeURIComponent(`สอบถาม ${nameFor(product)}`)}`}>สอบถามชิ้นนี้</a>
            <a className="button button-secondary" href={`tel:${company.phone}`}>โทรหาร้าน</a>
          </div>
        </div>
      </section>
    </div>
  );
}

function LookbookItem({ product, feature, onOpen }: { product: Product; feature?: boolean; onOpen: (product: Product) => void }) {
  return (
    <button className={feature ? 'lookbook-item lookbook-feature' : 'lookbook-item'} type="button" onClick={() => onOpen(product)}>
      <span className="lookbook-image"><img src={product.image} alt={nameFor(product)} width="900" height="1100" loading="lazy" /></span>
      <span className="lookbook-caption">
        <span className="lookbook-caption-top"><strong>{product.categoryLabel}</strong><em>฿{formatPrice(product.price)}</em></span>
        <span>{nameFor(product)}</span>
        <small>เปิดรายละเอียด</small>
      </span>
    </button>
  );
}

function CatalogueRow({ product, index, onOpen }: { product: Product; index: number; onOpen: (product: Product) => void }) {
  return (
    <article className="catalogue-row">
      <button className="catalogue-row-main" type="button" onClick={() => onOpen(product)} aria-label={`ดูรายละเอียด ${nameFor(product)}`}>
        <span className="catalogue-number">{String(index + 1).padStart(2, '0')}</span>
        <span className="catalogue-thumb"><img src={product.image} alt="" width="160" height="190" loading="lazy" /></span>
        <span className="catalogue-name"><strong>{nameFor(product)}</strong><small>{product.englishName}</small></span>
        <span className="catalogue-type">{product.categoryLabel}</span>
        <span className="catalogue-color">{product.color || '—'}</span>
        <span className="catalogue-price">฿{formatPrice(product.price)}</span>
        <span className="catalogue-arrow" aria-hidden="true">↗</span>
      </button>
    </article>
  );
}

export default function OverBoy() {
  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const featured = useMemo(() => {
    const preferred = ['shirt', 'trousers', 'blazer'].map((category) => products.find((product) => product.category === category));
    return preferred.filter(Boolean) as Product[];
  }, []);

  const filteredProducts = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    return products.filter((product) => {
      const categoryMatches = activeCategory === 'all' || product.category === activeCategory;
      const textMatches = !normalized || `${nameFor(product)} ${product.englishName} ${product.color}`.toLowerCase().includes(normalized);
      return categoryMatches && textMatches;
    });
  }, [activeCategory, searchTerm]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.thaiName,
    alternateName: company.englishName,
    url: siteUrl,
    email: company.email,
    telephone: company.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '103 หมู่ 11 ตำบลทุ่งสะโตก',
      addressLocality: 'สันป่าตอง',
      addressRegion: 'เชียงใหม่',
      addressCountry: 'TH',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'แคตตาล็อกเสื้อผ้าผู้ชาย Over Boy',
      itemListElement: products.map((product) => ({
        '@type': 'Offer',
        priceCurrency: 'THB',
        price: product.price,
        itemOffered: { '@type': 'Product', name: nameFor(product), image: `${siteUrl}${product.image}` },
      })),
    },
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="over-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="over-nav">
        <div className="over-nav-inner">
          <a className="over-wordmark" href="#top" onClick={closeMenu} aria-label="OVER BOY หน้าแรก">
            <span>OVER BOY</span>
            <small>BIG FIT / EASY DAYS</small>
          </a>
          <nav className={menuOpen ? 'over-menu is-open' : 'over-menu'} aria-label="เมนูหลัก">
            <a href="#lookbook" onClick={closeMenu}>Lookbook</a>
            <a href="#catalogue" onClick={closeMenu}>Catalogue</a>
            <a href="#fit" onClick={closeMenu}>Fit notes</a>
          </nav>
          <a className="over-nav-contact" href={`tel:${company.phone}`}>คุยกับร้าน <span>↗</span></a>
          <button className="over-menu-button" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'ปิดเมนู' : 'เปิดเมนู'} aria-expanded={menuOpen}>เมนู</button>
        </div>
      </header>

      <section className="hero-poster" id="top">
        <div className="hero-poster-copy">
          <p className="hero-kicker"><span>17 / 12</span><span>เชียงใหม่</span></p>
          <h1>ตัวใหญ่<br /><span>ก็มีทรง</span></h1>
          <p className="hero-lead">เสื้อผ้าผู้ชายไซซ์ใหญ่ที่เลือกง่าย ใส่สบาย และยังเป็นสไตล์ของคุณเอง</p>
          <div className="hero-poster-actions">
            <a className="button button-primary" href="#catalogue">เปิดดูเสื้อผ้า <span>↘</span></a>
            <a className="line-link" href={`tel:${company.phone}`}>สอบถามร้าน</a>
          </div>
          <div className="hero-signature">
            <span>เสื้อ / กางเกง / ชุดลำลอง</span>
            <span>สำหรับผู้ชายที่ไม่อยากแต่งตัวให้ยุ่งยาก</span>
          </div>
        </div>
        <figure className="hero-poster-image">
          <img src="/images/over-boy-hero.png" alt="ผู้ชายไทยสวมเสื้อผ้าลำลองสไตล์ Over Boy" width="1536" height="1024" fetchPriority="high" />
          <figcaption><span>OVER BOY / LOOK 01</span><span>เสื้อผ้าที่ให้พื้นที่กับคนใส่</span></figcaption>
        </figure>
      </section>

      <section className="index-strip" aria-label="ข้อมูลร้าน">
        <div className="index-strip-inner">
          <span className="index-label">INDEX 001</span>
          <p>เริ่มจากทรงที่ทำให้คุณขยับได้เต็มที่ แล้วค่อยเติมรายละเอียดที่เป็นคุณ</p>
          <span className="index-address">{company.shortAddress}, {company.phoneDisplay}</span>
        </div>
      </section>

      <section className="lookbook-section" id="lookbook">
        <div className="section-frame">
          <div className="section-intro">
            <div>
              <h2>แต่งตัวให้ใหญ่<br />แต่ไม่ต้องเยอะ</h2>
              <p className="section-lead">เลือกหนึ่งชิ้นที่ชอบ แล้วให้ทรงกับสีทำงานต่อเอง</p>
            </div>
          </div>
          <div className="lookbook-grid">
            {featured.map((product, index) => <LookbookItem key={product.id} product={product} feature={index === 0} onOpen={setSelectedProduct} />)}
          </div>
        </div>
      </section>

      <section className="catalogue-section" id="catalogue">
        <div className="section-frame">
          <div className="catalogue-head">
            <div>
              <h2>เสื้อผ้าที่<br />เลือกดูได้จริง</h2>
            </div>
            <p className="section-lead">รายการสินค้าจริงพร้อมภาพ ราคา และสีที่แสดงไว้ให้เริ่มคุยกับร้านได้ง่ายขึ้น</p>
          </div>
          <div className="catalogue-tools">
            <div className="filter-list" aria-label="กรองประเภทสินค้า">
              {categoryOrder.map((category) => (
                <button className={activeCategory === category ? 'filter-button is-active' : 'filter-button'} type="button" key={category} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category}>
                  {category === 'all' ? 'ทั้งหมด' : categoryLabels[category]}
                </button>
              ))}
            </div>
            <label className="search-box"><span className="visually-hidden">ค้นหาสินค้า</span><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="ค้นหาเสื้อ สี หรือทรง" /></label>
          </div>
          <div className="catalogue-meta" role="status"><span>{filteredProducts.length} รายการ</span><span>กดที่รายการเพื่อดูรายละเอียด</span></div>
          {filteredProducts.length > 0 ? <div className="catalogue-list">{filteredProducts.map((product, index) => <CatalogueRow key={product.id} product={product} index={index} onOpen={setSelectedProduct} />)}</div> : <div className="empty-state"><p>ยังไม่พบรายการที่ตรงกับคำค้น</p><button type="button" onClick={() => { setSearchTerm(''); setActiveCategory('all'); }}>ล้างการค้นหา</button></div>}
        </div>
      </section>

      <section className="fit-section" id="fit">
        <div className="section-frame fit-layout">
          <div>
            <h2>เสื้อผ้าที่ดี<br />เริ่มจากการ<br />ไม่ฝืนตัวเอง</h2>
          </div>
          <div className="fit-copy">
            <p className="fit-lead">ไม่ต้องแต่งตัวเก่งก็เริ่มได้ แค่รู้ว่าชอบให้เสื้อผ้าอยู่กับตัวอย่างไร</p>
            <div className="fit-list">
              <div><span>01</span><strong>ช่วงไหล่</strong><p>ให้ขยับแขนและไหล่ได้เป็นธรรมชาติ</p></div>
              <div><span>02</span><strong>ช่วงตัว</strong><p>มีพื้นที่พอดี ไม่รัด และไม่ต้องคอยดึงเสื้อ</p></div>
              <div><span>03</span><strong>ความยาว</strong><p>เลือกให้เข้ากับวันที่ยืน เดิน หรือนั่งจริง</p></div>
            </div>
            <a className="line-link" href={`mailto:${company.email}`}>ส่งคำถามให้ร้าน <span>↗</span></a>
          </div>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="section-frame contact-layout">
          <div className="contact-main">
            <h2>ชอบชิ้นไหน<br />คุยกันได้</h2>
            <p>แคตตาล็อกนี้ใช้เป็นจุดเริ่มต้น เลือกรายการที่ชอบแล้วติดต่อร้านโดยตรงได้เลย</p>
            <div className="contact-actions"><a className="button button-light" href={`tel:${company.phone}`}>โทร {company.phoneDisplay}</a><a className="contact-email" href={`mailto:${company.email}`}>{company.email}</a></div>
          </div>
          <address>{company.thaiName}<br />{company.address}</address>
        </div>
      </section>

      <footer className="over-footer">
        <div className="section-frame footer-inner">
          <div><p className="footer-wordmark">OVER BOY</p><p>{company.englishName}</p></div>
          <div className="footer-links"><a href="#top">กลับขึ้นบน</a><a href={`mailto:${company.email}`}>อีเมลร้าน</a></div>
          <p className="footer-legal">เลขนิติบุคคล {company.registration}</p>
        </div>
      </footer>

      {selectedProduct ? <ProductDialog product={selectedProduct} onClose={() => setSelectedProduct(null)} /> : null}
    </main>
  );
}
