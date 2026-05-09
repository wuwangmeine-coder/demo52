import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.container9}>
      <div className={styles.theme1}>
        <div className={styles.border}>
          <div className={styles.background} />
          <div className={styles.background2}>
            <img src="../image/mo9z5975-4oa21wx.svg" className={styles.container} />
          </div>
        </div>
        <div className={styles.container2}>
          <p className={styles.text}>Modern Minimal</p>
        </div>
      </div>
      <div className={styles.theme2}>
        <div className={styles.container3}>
          <div className={styles.margin}>
            <div className={styles.background3} />
          </div>
          <div className={styles.background4} />
          <div className={styles.background5} />
        </div>
        <div className={styles.container4}>
          <p className={styles.text2}>Bold Editorial</p>
        </div>
      </div>
      <div className={styles.theme3}>
        <div className={styles.container7}>
          <div className={styles.container5}>
            <div className={styles.background6} />
            <div className={styles.background6} />
          </div>
          <div className={styles.container6}>
            <div className={styles.autoWrapper}>
              <div className={styles.background7} />
              <div className={styles.background8} />
            </div>
            <div className={styles.autoWrapper}>
              <div className={styles.background7} />
              <div className={styles.background8} />
            </div>
          </div>
        </div>
        <div className={styles.container8}>
          <p className={styles.text3}>Grid Commerce</p>
        </div>
      </div>
    </div>
  );
}

export default Component;
