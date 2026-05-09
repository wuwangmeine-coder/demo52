import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.main}>
      <div className={styles.header}>
        <p className={styles.heading1CuratedColle}>Curated Collections</p>
        <div className={styles.container}>
          <p className={styles.text}>
            Explore our meticulously crafted selection of modern minimalist pieces,
            <br />
            designed to elevate your living space.
          </p>
        </div>
      </div>
      <div className={styles.section}>
        <div className={styles.button}>
          <p className={styles.text2}>All Products</p>
        </div>
        <div className={styles.button2}>
          <p className={styles.text3}>Lighting</p>
        </div>
        <div className={styles.button3}>
          <p className={styles.text4}>Furniture</p>
        </div>
        <div className={styles.button4}>
          <p className={styles.text5}>Accessories</p>
        </div>
      </div>
      <div className={styles.section2}>
        <div className={styles.autoWrapper}>
          <div className={styles.article}>
            <div className={styles.backgroundBorderShad}>
              <div className={styles.auraLoungeSofa}>
                <div className={styles.overlayBorderShadowO}>
                  <p className={styles.text6}>BY LUXE STUDIO</p>
                </div>
              </div>
            </div>
            <div className={styles.container2}>
              <div className={styles.paragraph}>
                <p className={styles.heading3AuraLoungeSo}>Aura Lounge Sofa</p>
                <p className={styles.text7}>$2,450</p>
              </div>
              <p className={styles.furniture}>Furniture</p>
            </div>
          </div>
          <div className={styles.article2}>
            <div className={styles.backgroundBorderShad2}>
              <div className={styles.cloudAccentChair}>
                <div className={styles.overlayBorderShadowO2}>
                  <p className={styles.text8}>BY CLOUD COMFORT</p>
                </div>
              </div>
            </div>
            <div className={styles.container3}>
              <div className={styles.paragraph2}>
                <p className={styles.heading3CloudAccentC}>Cloud Accent Chair</p>
                <p className={styles.text9}>$890</p>
              </div>
              <p className={styles.furniture}>Furniture</p>
            </div>
          </div>
        </div>
        <div className={styles.autoWrapper2}>
          <div className={styles.article3}>
            <div className={styles.backgroundBorderShad3}>
              <div className={styles.serenePlatformBed}>
                <div className={styles.overlayBorderShadowO3}>
                  <p className={styles.text10}>BY NORDIC NEST</p>
                </div>
              </div>
            </div>
            <div className={styles.container4}>
              <div className={styles.paragraph3}>
                <p className={styles.heading3SerenePlatfo}>Serene Platform Bed</p>
                <p className={styles.text11}>$1,890</p>
              </div>
              <p className={styles.furniture}>Furniture</p>
            </div>
          </div>
          <div className={styles.article4}>
            <div className={styles.backgroundBorderShad4}>
              <div className={styles.prismTableLamp}>
                <div className={styles.overlayBorderShadowO4}>
                  <p className={styles.text12}>BY PRISM DESIGN</p>
                </div>
              </div>
            </div>
            <div className={styles.container5}>
              <div className={styles.paragraph4}>
                <p className={styles.heading3PrismTableLa}>Prism Table Lamp</p>
                <p className={styles.text9}>$320</p>
              </div>
              <p className={styles.furniture}>Lighting</p>
            </div>
          </div>
        </div>
        <div className={styles.autoWrapper3}>
          <div className={styles.article5}>
            <div className={styles.backgroundBorderShad5}>
              <div className={styles.luminaPendantDrop}>
                <div className={styles.overlayBorderShadowO5}>
                  <p className={styles.text13}>BY LUMOS LABS</p>
                </div>
              </div>
            </div>
            <div className={styles.container6}>
              <div className={styles.paragraph5}>
                <p className={styles.heading3LuminaPendan}>Lumina Pendant Drop</p>
                <p className={styles.text9}>$450</p>
              </div>
              <p className={styles.furniture}>Lighting</p>
            </div>
          </div>
          <div className={styles.article6}>
            <div className={styles.backgroundBorderShad6}>
              <div className={styles.originDiningTable}>
                <div className={styles.overlayBorderShadowO6}>
                  <p className={styles.text14}>BY OAK & IRON</p>
                </div>
              </div>
            </div>
            <div className={styles.container7}>
              <div className={styles.paragraph6}>
                <p className={styles.heading3OriginDining}>Origin Dining Table</p>
                <p className={styles.text11}>$1,600</p>
              </div>
              <p className={styles.furniture}>Furniture</p>
            </div>
          </div>
        </div>
        <div className={styles.autoWrapper4}>
          <div className={styles.article7}>
            <div className={styles.backgroundBorderShad7}>
              <div className={styles.geoCeramicVessel}>
                <div className={styles.overlayBorderShadowO7}>
                  <p className={styles.text15}>BY MINIMALIST HOME</p>
                </div>
              </div>
            </div>
            <div className={styles.container8}>
              <div className={styles.paragraph7}>
                <p className={styles.heading3GeoCeramicVe}>Geo Ceramic Vessel</p>
                <p className={styles.text16}>$120</p>
              </div>
              <p className={styles.furniture}>Accessories</p>
            </div>
          </div>
          <div className={styles.article8}>
            <div className={styles.backgroundBorderShad8}>
              <div className={styles.horizonFloorMirror}>
                <div className={styles.overlayBorderShadowO7}>
                  <p className={styles.text15}>BY REFLEX INTERIORS</p>
                </div>
              </div>
            </div>
            <div className={styles.container9}>
              <div className={styles.paragraph8}>
                <p className={styles.heading3HorizonFloor}>Horizon Floor Mirror</p>
                <p className={styles.text9}>$580</p>
              </div>
              <p className={styles.furniture}>Accessories</p>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.container10}>
        <div className={styles.button5}>
          <p className={styles.text17}>Load More</p>
        </div>
      </div>
    </div>
  );
}

export default Component;
