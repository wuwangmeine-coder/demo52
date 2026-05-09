import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.actions}>
      <div className={styles.button}>
        <p className={styles.text}>View My Store</p>
      </div>
      <div className={styles.button2}>
        <p className={styles.text2}>Create Another Store</p>
      </div>
    </div>
  );
}

export default Component;
