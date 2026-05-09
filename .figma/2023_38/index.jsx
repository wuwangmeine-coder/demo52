import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.logos}>
      <div className={styles.fictionalCompanyLogo}>
        <img src="../image/mm0q4e4d-e22z58u.svg" className={styles.logomark} />
        <img src="../image/mm0q4e4d-r9pqsbr.svg" className={styles.logotype} />
      </div>
      <img
        src="../image/mm0q4e4d-gskgsii.svg"
        className={styles.fictionalCompanyLogo2}
      />
      <div className={styles.fictionalCompanyLogo3}>
        <img src="../image/mm0q4e4d-9eigkva.svg" className={styles.logomark2} />
        <img src="../image/mm0q4e4d-qb6hib9.svg" className={styles.logotype2} />
      </div>
      <div className={styles.fictionalCompanyLogo4}>
        <img src="../image/mm0q4e4d-ibmgxq2.svg" className={styles.logomark2} />
        <img src="../image/mm0q4e4d-y6iyt7z.svg" className={styles.logotype3} />
      </div>
    </div>
  );
}

export default Component;
