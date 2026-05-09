import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.logos}>
      <div className={styles.fictionalCompanyLogo}>
        <img src="../image/mm0q4m1u-ofwi08o.svg" className={styles.logomark} />
        <img src="../image/mm0q4m1u-7nvs8g7.svg" className={styles.logotype} />
      </div>
      <div className={styles.fictionalCompanyLogo2}>
        <img src="../image/mm0q4m1u-20ttjyg.svg" className={styles.logomark2} />
        <img src="../image/mm0q4m1u-rikenyw.svg" className={styles.logotype2} />
      </div>
      <div className={styles.fictionalCompanyLogo3}>
        <img src="../image/mm0q4m1u-k97nwt7.svg" className={styles.logomark2} />
        <img src="../image/mm0q4m1u-797x56k.svg" className={styles.logotype3} />
      </div>
      <img
        src="../image/mm0q4m1u-qbyj6xg.svg"
        className={styles.fictionalCompanyLogo4}
      />
    </div>
  );
}

export default Component;
