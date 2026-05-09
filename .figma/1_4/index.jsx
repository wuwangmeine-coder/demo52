import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.formContainerCard}>
      <div className={styles.decorativeTopEdge} />
      <div className={styles.container9}>
        <div className={styles.header}>
          <div className={styles.heading1}>
            <p className={styles.text}>Create Your Store</p>
          </div>
          <div className={styles.container}>
            <p className={styles.text2}>
              Set up your digital storefront to start selling.
            </p>
          </div>
        </div>
        <div className={styles.multiStepProgressBar}>
          <div className={styles.step1Active}>
            <div className={styles.backgroundShadow}>
              <p className={styles.text3}>1</p>
            </div>
            <p className={styles.text4}>Basic Info</p>
          </div>
          <div className={styles.connectingLine1Margi}>
            <div className={styles.connectingLine1} />
          </div>
          <div className={styles.step2Inactive}>
            <div className={styles.backgroundBorder}>
              <p className={styles.text5}>2</p>
            </div>
            <p className={styles.text6}>Store Appearance</p>
          </div>
          <div className={styles.connectingLine2Margi}>
            <div className={styles.connectingLine2} />
          </div>
          <div className={styles.step3Inactive}>
            <div className={styles.backgroundBorder}>
              <p className={styles.text5}>3</p>
            </div>
            <p className={styles.text7}>Verification</p>
          </div>
        </div>
        <div className={styles.section1ContentBasic}>
          <div className={styles.container4}>
            <div className={styles.fieldStoreName}>
              <p className={styles.storeName}>Store Name *</p>
              <div className={styles.container2}>
                <p className={styles.eGAcmeSupplies}>e.g. Acme Supplies</p>
              </div>
            </div>
            <div className={styles.fieldStoreSubdomain}>
              <p className={styles.storeName}>Store Subdomain *</p>
              <div className={styles.border}>
                <div className={styles.container3}>
                  <p className={styles.eGAcmeSupplies}>acmesupplies</p>
                </div>
                <div className={styles.backgroundVerticalBo}>
                  <p className={styles.text8}>.epitome.shop</p>
                </div>
              </div>
            </div>
          </div>
          <div className={styles.fieldCategorySelecti}>
            <p className={styles.storeName}>Primary Category *</p>
            <div className={styles.imageClip}>
              <img src="../image/mo9yryza-sx8evwb.svg" className={styles.sVg} />
              <p className={styles.selectACategory}>Select a category</p>
              <div className={styles.container6}>
                <img
                  src="../image/mo9yryza-ir8og9f.svg"
                  className={styles.container5}
                />
              </div>
            </div>
          </div>
          <div className={styles.fieldStoreDescriptio}>
            <div className={styles.label}>
              <p className={styles.text9}>Store Description</p>
              <p className={styles.text10}>Optional</p>
            </div>
            <div className={styles.container7}>
              <p className={styles.brieflyDescribeWhatY}>
                Briefly describe what you sell to help customers understand your
                business...
              </p>
            </div>
          </div>
        </div>
        <div className={styles.footerActions}>
          <div className={styles.button}>
            <img
              src="../image/mo9yryza-paji2mm.svg"
              className={styles.container8}
            />
            <p className={styles.text11}>Back</p>
          </div>
          <div className={styles.button2}>
            <p className={styles.text12}>Continue</p>
            <img
              src="../image/mo9yryza-m2r9k8b.svg"
              className={styles.container8}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Component;
