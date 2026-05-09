import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.logos}>
      <div className={styles.fictionalCompanyLogo}>
        <img src="../image/mm0q42fq-e6jldy3.svg" className={styles.logomark} />
        <img src="../image/mm0q42fq-1f865m7.svg" className={styles.logotype} />
      </div>
      <div className={styles.fictionalCompanyLogo2}>
        <img src="../image/mm0q42fq-z7doplg.svg" className={styles.logomark2} />
        <img src="../image/mm0q42fq-zcltmia.svg" className={styles.logotype2} />
      </div>
      <div className={styles.fictionalCompanyLogo3}>
        <img src="../image/mm0q42fq-ylatm2w.svg" className={styles.logomark3} />
        <img src="../image/mm0q42fq-al2r7ux.svg" className={styles.logotype3} />
      </div>
      <div className={styles.fictionalCompanyLogo4}>
        <img src="../image/mm0q42fq-zp98o8m.svg" className={styles.logomark2} />
        <img src="../image/mm0q42fq-0oh9kos.svg" className={styles.logotype4} />
      </div>
    </div>
  );
}

export default Component;
