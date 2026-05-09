import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.mainContentCanvas}>
      <div className={styles.decorativeTopLine} />
      <div className={styles.container10}>
        <div className={styles.header}>
          <div className={styles.heading1}>
            <p className={styles.text}>Store Verification</p>
          </div>
          <div className={styles.container}>
            <p className={styles.text2}>
              Verify your identity or business license to start selling.
            </p>
          </div>
        </div>
        <div className={styles.progressIndicator}>
          <div className={styles.step1Completed}>
            <div className={styles.backgroundShadow}>
              <img
                src="../image/moa3z7z1-qh7cebu.svg"
                className={styles.container2}
              />
            </div>
            <p className={styles.text3}>Basic Info</p>
          </div>
          <div className={styles.connectingLine1Margi}>
            <div className={styles.connectingLine1} />
          </div>
          <div className={styles.step2Completed}>
            <div className={styles.backgroundShadow}>
              <img
                src="../image/moa3z7z1-qh7cebu.svg"
                className={styles.container2}
              />
            </div>
            <p className={styles.text4}>Store Appearance</p>
          </div>
          <div className={styles.connectingLine1Margi}>
            <div className={styles.connectingLine1} />
          </div>
          <div className={styles.step3Active}>
            <div className={styles.backgroundShadow2}>
              <p className={styles.text5}>3</p>
            </div>
            <p className={styles.text6}>Verification</p>
          </div>
        </div>
        <div className={styles.formArea}>
          <p className={styles.businessLicenseIdVer}>
            Business License / ID Verification
          </p>
          <div className={styles.backgroundBorder}>
            <div className={styles.background}>
              <img
                src="../image/moa3z7z1-fh5qshr.svg"
                className={styles.container3}
              />
            </div>
            <div className={styles.container5}>
              <p className={styles.text9}>
                <span className={styles.text7}>Click to upload</span>
                <span className={styles.text8}>&nbsp;or drag and drop</span>
              </p>
              <div className={styles.container4}>
                <p className={styles.text10}>SVG, PNG, JPG or PDF (max. 10MB)</p>
              </div>
            </div>
          </div>
          <div className={styles.container7}>
            <img
              src="../image/moa3z7z1-0618cbn.svg"
              className={styles.container6}
            />
            <p className={styles.text11}>
              Your data is securely encrypted and used solely for identity
              verification according to our Privacy Policy.
            </p>
          </div>
        </div>
        <div className={styles.actions}>
          <div className={styles.button}>
            <img
              src="../image/moa3z7z1-8pahgvs.svg"
              className={styles.container8}
            />
            <p className={styles.text12}>Back</p>
          </div>
          <div className={styles.button2}>
            <p className={styles.text13}>Submit for Review</p>
            <img
              src="../image/moa3z7z1-lqn4nje.svg"
              className={styles.container9}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Component;
