'use client';

import { useEffect, useMemo, useState } from 'react';
import { categoryLabels, products, type Product, type ProductCategory } from '@/lib/products';
import { company, siteUrl } from '@/lib/site';

const categoryOrder: Array<'all' | ProductCategory> = ['all', 'shirt', 'trousers', 'blazer'];

type IntentId = 'work' | 'easy' | 'weekend' | 'meet';
type Slot = 'top' | 'bottom';

type IntentLook = {
  id: IntentId;
  label: string;
  hint: string;
  title: string;
  description: string;
  top: Product;
  bottom: Product;
};

function productAt(category: ProductCategory, index = 0) {
  return products.filter((product) => product.category === category)[index] ?? products[0];
}

function productByHandle(handle: string, fallbackCategory: ProductCategory, fallbackIndex = 0) {
  return products.find((product) => product.handle === handle) ?? productAt(fallbackCategory, fallbackIndex);
}

function uniqueByHandle(items: Product[]) {
  return Array.from(new Map(items.map((product) => [product.handle, product])).values());
}

const intentLooks: IntentLook[] = [
  { id: 'work', label: 'ไปทำงาน', hint: 'ดูเรียบขึ้นทันที', title: 'คมขึ้นนิดเดียว', description: 'เสื้อเชิ้ตกับกางเกงเอวสบายที่คุยกันได้ ใส่แล้วไม่ต้องคอยคุมช่วงท้องทั้งวัน', top: productByHandle('gq-bear-size-oxford-shirt', 'shirt'), bottom: productByHandle('bear-work-pants', 'trousers') },
  { id: 'easy', label: 'วันสบาย', hint: 'หยิบใส่ได้บ่อย', title: 'สบายแบบมีจังหวะ', description: 'เสื้อยืดทรงใหญ่กับยีนส์ Relaxed Fit ที่มีพื้นที่ให้ช่วงอก เอว และต้นขา', top: productByHandle('gq-bear-size-t-shirt', 'shirt'), bottom: productByHandle('gq-bear-size-jeans-relaxed-fit', 'trousers') },
  { id: 'weekend', label: 'ออกไปข้างนอก', hint: 'ไม่เป็นทางการเกินไป', title: 'ออกจากบ้านแบบไม่คิดเยอะ', description: 'เสื้อผ้าที่มีน้ำหนักขึ้นอีกนิด แต่ยังยกแขน เดิน และนั่งได้เต็มที่', top: productByHandle('gq-bear-size-cool-tech-t-shirt', 'shirt'), bottom: productByHandle('gq-bear-size-shorts', 'trousers') },
  { id: 'meet', label: 'เจอเพื่อน', hint: 'เพิ่มชั้นนอกให้ชุด', title: 'แต่งเพิ่มหนึ่งชั้น', description: 'ฮู้ดดี้ไซซ์ใหญ่สำหรับใส่ทับชุดเดิม เพิ่มบุคลิกโดยไม่รัดช่วงตัว', top: productByHandle('gq-bear-size-hoodie', 'blazer'), bottom: productByHandle('bear-size-sweat-pant', 'trousers') },
];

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
      <section className="product-dialog" role="dialog" aria-modal="true" aria-labelledby="product-dialog-title" onMouseDown={(event) => event.stopPropagation()}>
        <button className="dialog-close" type="button" onClick={onClose} aria-label="ปิดรายละเอียดสินค้า">ปิด</button>
        <div className="dialog-image-wrap"><img src={product.image} alt={nameFor(product)} width="900" height="1100" /></div>
        <div className="dialog-copy">
          <p className="dialog-category">{product.categoryLabel}</p>
          <h2 id="product-dialog-title">{nameFor(product)}</h2>
          <p className="dialog-description">ดูภาพจริงพร้อมไซซ์และทรงที่ทำมาให้ช่วงอก เอว และต้นขามีพื้นที่ แล้วคุยกับร้านเพื่อเลือกชิ้นที่เหมาะกับคุณ</p>
          <dl className="detail-list">
            <div><dt>ประเภท</dt><dd>{product.categoryLabel}</dd></div>
            <div><dt>สีที่แสดง</dt><dd>{product.color || 'สอบถามร้าน'}</dd></div>
            <div><dt>ไซซ์</dt><dd>{product.sizeRange}</dd></div>
            <div><dt>ทรง</dt><dd>{product.fitNote}</dd></div>
            <div><dt>ราคา</dt><dd>฿{formatPrice(product.price)}</dd></div>
          </dl>
          <p className="dialog-note">ราคาและรายละเอียดใช้สำหรับเดโมแคตตาล็อก กรุณาสอบถามร้านก่อนสั่งซื้อ</p>
          <div className="dialog-actions"><a className="button button-primary" href={`mailto:${company.email}?subject=${encodeURIComponent(`สอบถาม ${nameFor(product)}`)}`}>สอบถามชิ้นนี้</a><a className="button button-secondary" href={`tel:${company.phone}`}>โทรหาร้าน</a></div>
        </div>
      </section>
    </div>
  );
}

function LookPiece({ product, label, onOpen }: { product: Product; label: string; onOpen: (product: Product) => void }) {
  return (
    <button className="look-piece" type="button" onClick={() => onOpen(product)} aria-label={`เปิดรายละเอียด ${nameFor(product)}`}>
      <span className="look-piece-head"><span>{label}</span><span>เปิดรายละเอียด</span></span>
      <span className="look-piece-image"><img src={product.image} alt={nameFor(product)} width="900" height="1100" loading="lazy" /></span>
      <span className="look-piece-foot"><strong>{nameFor(product)}</strong><em>฿{formatPrice(product.price)}</em></span>
    </button>
  );
}

function OptionTile({ product, selected, onSelect }: { product: Product; selected: boolean; onSelect: (product: Product) => void }) {
  return (
    <button className={selected ? 'option-tile is-selected' : 'option-tile'} type="button" onClick={() => onSelect(product)} aria-pressed={selected}>
      <span className="option-image"><img src={product.image} alt="" width="180" height="220" loading="lazy" /></span>
      <span className="option-copy"><strong>{nameFor(product)}</strong><small>{product.color || 'สีที่แสดง'} · {product.sizeRange} · ฿{formatPrice(product.price)}</small></span>
      <span className="option-status" aria-hidden="true">{selected ? 'เลือกอยู่' : 'เลือก'}</span>
    </button>
  );
}

function CatalogueRow({ product, index, onOpen }: { product: Product; index: number; onOpen: (product: Product) => void }) {
  return (
    <article className="catalogue-row">
      <button className="catalogue-row-main" type="button" onClick={() => onOpen(product)} aria-label={`ดูรายละเอียด ${nameFor(product)}`}>
        <span className="catalogue-number">{String(index + 1).padStart(2, '0')}</span>
        <span className="catalogue-thumb"><img src={product.image} alt="" width="160" height="190" loading="lazy" /></span>
        <span className="catalogue-name"><strong>{nameFor(product)}</strong><small>{product.sizeRange} · {product.fitNote}</small></span>
        <span className="catalogue-type">{product.categoryLabel}</span>
        <span className="catalogue-color">{product.color || '—'}</span>
        <span className="catalogue-price">฿{formatPrice(product.price)}</span>
        <span className="catalogue-open">ดู</span>
      </button>
    </article>
  );
}

export default function OverBoy() {
  const [activeIntent, setActiveIntent] = useState<IntentId>('easy');
  const [selectedSlot, setSelectedSlot] = useState<Slot>('top');
  const [topProduct, setTopProduct] = useState<Product>(intentLooks[1].top);
  const [bottomProduct, setBottomProduct] = useState<Product>(intentLooks[1].bottom);
  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showCatalogue, setShowCatalogue] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const activeLook = intentLooks.find((look) => look.id === activeIntent) ?? intentLooks[1];
  const topOptions = useMemo(() => uniqueByHandle(products.filter((product) => ['shirt', 'blazer'].includes(product.category))).slice(0, 12), []);
  const bottomOptions = useMemo(() => uniqueByHandle(products.filter((product) => product.category === 'trousers')), []);
  const optionProducts = selectedSlot === 'top' ? topOptions : bottomOptions;
  const selectedSlotProduct = selectedSlot === 'top' ? topProduct : bottomProduct;
  const filteredProducts = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    return products.filter((product) => {
      const categoryMatches = activeCategory === 'all' || product.category === activeCategory;
      const textMatches = !normalized || `${nameFor(product)} ${product.englishName} ${product.color}`.toLowerCase().includes(normalized);
      return categoryMatches && textMatches;
    });
  }, [activeCategory, searchTerm]);

  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Organization', name: company.thaiName, alternateName: company.englishName, url: siteUrl, email: company.email, telephone: company.phone,
    address: { '@type': 'PostalAddress', streetAddress: '103 หมู่ 11 ตำบลทุ่งสะโตก', addressLocality: 'สันป่าตอง', addressRegion: 'เชียงใหม่', addressCountry: 'TH' },
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'แคตตาล็อกเสื้อผ้าผู้ชาย Over Boy', itemListElement: products.map((product) => ({ '@type': 'Offer', priceCurrency: 'THB', price: product.price, itemOffered: { '@type': 'Product', name: nameFor(product), image: `${siteUrl}${product.image}` } })) },
  };

  const chooseIntent = (look: IntentLook) => {
    setActiveIntent(look.id);
    setTopProduct(look.top);
    setBottomProduct(look.bottom);
    setSelectedSlot('top');
  };

  const chooseSlotProduct = (product: Product) => {
    if (selectedSlot === 'top') setTopProduct(product);
    else setBottomProduct(product);
  };

  const openCatalogue = () => {
    setShowCatalogue(true);
    window.setTimeout(() => document.getElementById('all-products')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  };

  return (
    <main className="over-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="over-nav">
        <div className="over-nav-inner">
          <a className="over-wordmark" href="#top" onClick={() => setMenuOpen(false)} aria-label="OVER BOY หน้าแรก"><span>OVER BOY</span><small>BIG FIT / EASY DAYS</small></a>
          <nav className={menuOpen ? 'over-menu is-open' : 'over-menu'} aria-label="เมนูหลัก">
            <a href="#start" onClick={() => setMenuOpen(false)}>เลือกชุด</a>
            <a href="#looks" onClick={() => setMenuOpen(false)}>ลองจับคู่</a>
            <button type="button" onClick={() => { setMenuOpen(false); openCatalogue(); }}>สินค้าทั้งหมด</button>
          </nav>
          <a className="over-nav-contact" href={`tel:${company.phone}`}>คุยกับร้าน</a>
          <button className="over-menu-button" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'ปิดเมนู' : 'เปิดเมนู'} aria-expanded={menuOpen}>เมนู</button>
        </div>
      </header>

      <section className="fit-finder" id="top">
        <div className="fit-finder-copy" id="start">
          <h1>เสื้อผ้า<br /><span>ผู้ชายไซซ์ใหญ่</span></h1>
          <div className="fit-question"><h2>วันนี้จะใส่ไปไหน</h2><p>เริ่มจากสินค้าที่มีไซซ์ 3XL ถึง 8XL แล้วค่อยปรับเสื้อกับกางเกงให้เป็นชุดของคุณ</p></div>
          <div className="intent-list" aria-label="เลือกสถานการณ์การแต่งตัว">
            {intentLooks.map((look, index) => <button className={activeIntent === look.id ? 'intent-choice is-active' : 'intent-choice'} type="button" key={look.id} onClick={() => chooseIntent(look)} aria-pressed={activeIntent === look.id}><span className="intent-number">{String(index + 1).padStart(2, '0')}</span><span className="intent-copy"><strong>{look.label}</strong><small>{look.hint}</small></span><span className="intent-state">{activeIntent === look.id ? 'กำลังดู' : 'เลือก'}</span></button>)}
          </div>
        </div>
        <figure className="fit-finder-image"><img src="/images/over-boy-hero.png" alt="ผู้ชายไทยสวมเสื้อผ้าลำลองสไตล์ Over Boy" width="1536" height="1024" fetchPriority="high" /><figcaption><span>ตัวอย่างลุคจาก Over Boy</span><span>เลือกชิ้นที่ใช่ แล้วเปลี่ยนได้</span></figcaption></figure>
      </section>

      <section className="look-section" id="looks">
        <div className="section-frame">
          <div className="look-section-head"><div><h2>{activeLook.title}</h2><p className="section-label">ลุคที่เลือกอยู่</p></div><p>{activeLook.description}</p></div>
          <div className="look-layout">
            <div className="look-board" aria-label="ชุดที่กำลังดู"><LookPiece product={topProduct} label="ชิ้นบน" onOpen={setSelectedProduct} /><span className="look-plus" aria-hidden="true">+</span><LookPiece product={bottomProduct} label="ชิ้นล่าง" onOpen={setSelectedProduct} /></div>
            <aside className="mix-panel"><div className="mix-panel-head"><h3>เปลี่ยนชิ้นที่อยากลอง</h3><p className="section-label">ปรับชุด</p><p>ลองจับคู่จากรายการสินค้า โดยไม่ต้องเริ่มเลือกใหม่ทั้งชุด</p></div><div className="slot-tabs" role="tablist" aria-label="เลือกชิ้นส่วนของชุด"><button className={selectedSlot === 'top' ? 'slot-tab is-active' : 'slot-tab'} type="button" role="tab" aria-selected={selectedSlot === 'top'} onClick={() => setSelectedSlot('top')}>เสื้อ / ชั้นบน</button><button className={selectedSlot === 'bottom' ? 'slot-tab is-active' : 'slot-tab'} type="button" role="tab" aria-selected={selectedSlot === 'bottom'} onClick={() => setSelectedSlot('bottom')}>กางเกง</button></div><div className="option-list">{optionProducts.slice(0, 8).map((product) => <OptionTile key={product.id} product={product} selected={selectedSlotProduct.id === product.id} onSelect={chooseSlotProduct} />)}</div><p className="mix-panel-note">กดที่ภาพใหญ่เพื่อดูรายละเอียดสินค้า</p></aside>
          </div>
        </div>
      </section>

      <section className="catalogue-section" id="all-products">
        <div className="section-frame">
          <div className="catalogue-intro"><div><h2>สินค้าทั้งหมด</h2><p className="section-label">ไซซ์ใหญ่สำหรับผู้ชาย</p></div><div><p>ดูเสื้อ กางเกง และชั้นนอกที่มีไซซ์ใหญ่จริง พร้อมภาพ ราคา สี และโน้ตเรื่องทรง</p><button className="catalogue-toggle" type="button" onClick={() => setShowCatalogue((open) => !open)}>{showCatalogue ? 'ซ่อนรายการ' : 'เปิดรายการทั้งหมด'}</button></div></div>
          {showCatalogue ? <div className="catalogue-content"><div className="catalogue-tools"><div className="filter-list" aria-label="กรองประเภทสินค้า">{categoryOrder.map((category) => <button className={activeCategory === category ? 'filter-button is-active' : 'filter-button'} type="button" key={category} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category}>{category === 'all' ? 'ทั้งหมด' : categoryLabels[category]}</button>)}</div><label className="search-box"><span className="visually-hidden">ค้นหาสินค้า</span><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="ค้นหาเสื้อ สี หรือทรง" /></label></div><div className="catalogue-meta" role="status"><span>{filteredProducts.length} รายการ</span><span>กดที่รายการเพื่อดูรายละเอียด</span></div>{filteredProducts.length > 0 ? <div className="catalogue-list">{filteredProducts.map((product, index) => <CatalogueRow key={product.id} product={product} index={index} onOpen={setSelectedProduct} />)}</div> : <div className="empty-state"><p>ยังไม่พบรายการที่ตรงกับคำค้น</p><button type="button" onClick={() => { setSearchTerm(''); setActiveCategory('all'); }}>ล้างการค้นหา</button></div>}</div> : null}
        </div>
      </section>

      <section className="contact-section" id="contact"><div className="section-frame contact-layout"><div className="contact-main"><h2>คุยกับร้าน<br />ได้โดยตรง</h2><p className="section-label">ถ้าชอบชิ้นไหน</p><p>ส่งชื่อสินค้าหรือภาพชุดที่ชอบมาได้เลย แคตตาล็อกนี้ใช้เป็นจุดเริ่มต้นในการคุยกัน</p><div className="contact-actions"><a className="button button-light" href={`tel:${company.phone}`}>โทร {company.phoneDisplay}</a><a className="contact-email" href={`mailto:${company.email}`}>{company.email}</a></div></div><address>{company.thaiName}<br />{company.address}<br /><br />{company.englishName}</address></div></section>
      <footer className="over-footer"><div className="section-frame footer-inner"><div><p className="footer-wordmark">OVER BOY</p><p>{company.englishName}</p></div><div className="footer-links"><a href="#top">กลับขึ้นบน</a><a href={`mailto:${company.email}`}>อีเมลร้าน</a></div><p className="footer-legal">เลขนิติบุคคล {company.registration}</p></div></footer>
      {selectedProduct ? <ProductDialog product={selectedProduct} onClose={() => setSelectedProduct(null)} /> : null}
    </main>
  );
}
