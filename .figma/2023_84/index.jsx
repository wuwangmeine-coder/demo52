import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.logos}>
      <img
        src="../image/mm0q3w1y-fo0c1yc.svg"
        className={styles.fictionalCompanyLogo}
      />
      <div className={styles.fictionalCompanyLogo2}>
        <img src="../image/mm0q3w1y-wye9iq8.svg" className={styles.logomark} />
        <img src="../image/mm0q3w1y-b9io6xt.svg" className={styles.logotype} />
      </div>
      <div className={styles.fictionalCompanyLogo3}>
        <img src="../image/mm0q3w1y-gdqz9k5.svg" className={styles.logomark} />
        <img src="../image/mm0q3w1y-jvmxotf.svg" className={styles.logotype2} />
      </div>
      <div className={styles.fictionalCompanyLogo4}>
        <img src="../image/mm0q3w1y-08hz00f.svg" className={styles.logomark} />
        <img src="../image/mm0q3w1y-41p0lk0.svg" className={styles.logotype3} />
      </div>
    </div>
  );
}

export default Component;
