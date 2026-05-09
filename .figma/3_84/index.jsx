import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.mainContentCanvas}>
      <div className={styles.decorativeTopLine} />
      <div className={styles.container18}>
        <div className={styles.header}>
          <div className={styles.heading1}>
            <p className={styles.storeAppearance}>Store Appearance</p>
          </div>
          <div className={styles.container}>
            <p className={styles.text}>
              Define how your store looks and feels to your customers.
            </p>
          </div>
        </div>
        <div className={styles.progressIndicator}>
          <div className={styles.step1Completed}>
            <div className={styles.backgroundShadow}>
              <img
                src="../image/mo9z18qi-fo4l6bq.svg"
                className={styles.container2}
              />
            </div>
            <p className={styles.text2}>Basic Info</p>
          </div>
          <div className={styles.connectingLine1Margi}>
            <div className={styles.connectingLine1} />
          </div>
          <div className={styles.step2Active}>
            <div className={styles.backgroundShadow2}>
              <p className={styles.text3}>2</p>
            </div>
            <p className={styles.text4}>Store Appearance</p>
          </div>
          <div className={styles.connectingLine2Margi}>
            <div className={styles.connectingLine2} />
          </div>
          <div className={styles.step3Pending}>
            <div className={styles.backgroundBorder}>
              <p className={styles.text5}>3</p>
            </div>
            <p className={styles.text6}>Verification</p>
          </div>
        </div>
        <div className={styles.formArea}>
          <div className={styles.storeLogo2}>
            <p className={styles.storeLogo}>Store Logo</p>
            <p className={styles.uploadAHighResolutio}>
              Upload a high-resolution logo (PNG or SVG recommended).
            </p>
            <div className={styles.backgroundBorder2}>
              <div className={styles.background}>
                <img
                  src="../image/mo9z18qi-m0euyvl.svg"
                  className={styles.container3}
                />
              </div>
              <div className={styles.container5}>
                <p className={styles.text9}>
                  <span className={styles.text7}>Click to upload</span>
                  <span className={styles.text8}>&nbsp;or drag and drop</span>
                </p>
                <div className={styles.container4}>
                  <p className={styles.text10}>
                    SVG, PNG, JPG or GIF (max. 800x400px)
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className={styles.brandColor}>
            <p className={styles.storeLogo}>Brand Color</p>
            <p className={styles.uploadAHighResolutio}>
              This color will be used for buttons, links, and accents.
            </p>
            <div className={styles.container7}>
              <div className={styles.button}>
                <div className={styles.buttonShadow}>
                  <img
                    src="../image/mo9z18qi-fo4l6bq.svg"
                    className={styles.container6}
                  />
                </div>
              </div>
              <div className={styles.button2} />
              <div className={styles.button3} />
              <div className={styles.button4} />
              <div className={styles.button5} />
              <div className={styles.button6} />
              <div className={styles.margin}>
                <div className={styles.verticalDivider} />
              </div>
              <div className={styles.backgroundBorder4}>
                <div className={styles.backgroundBorder3} />
                <p className={styles.text11}>#111827</p>
              </div>
            </div>
          </div>
          <div className={styles.storeTheme}>
            <p className={styles.storeLogo}>Store Theme</p>
            <p className={styles.uploadAHighResolutio}>
              Choose a starting layout for your storefront.
            </p>
            <div className={styles.container16}>
              <div className={styles.theme1}>
                <div className={styles.border}>
                  <div className={styles.background2} />
                  <div className={styles.background3}>
                    <img
                      src="../image/mo9z18qj-zalfu7c.svg"
                      className={styles.container8}
                    />
                  </div>
                </div>
                <div className={styles.container9}>
                  <p className={styles.text12}>Modern Minimal</p>
                </div>
              </div>
              <div className={styles.theme2}>
                <div className={styles.container10}>
                  <div className={styles.margin2}>
                    <div className={styles.background4} />
                  </div>
                  <div className={styles.background5} />
                  <div className={styles.background6} />
                </div>
                <div className={styles.container11}>
                  <p className={styles.text13}>Bold Editorial</p>
                </div>
              </div>
              <div className={styles.theme3}>
                <div className={styles.container14}>
                  <div className={styles.container12}>
                    <div className={styles.background7} />
                    <div className={styles.background7} />
                  </div>
                  <div className={styles.container13}>
                    <div className={styles.autoWrapper}>
                      <div className={styles.background8} />
                      <div className={styles.background9} />
                    </div>
                    <div className={styles.autoWrapper}>
                      <div className={styles.background8} />
                      <div className={styles.background9} />
                    </div>
                  </div>
                </div>
                <div className={styles.container15}>
                  <p className={styles.text14}>Grid Commerce</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.actions}>
          <div className={styles.button7}>
            <img
              src="../image/mo9z18qj-xg0rh8m.svg"
              className={styles.container17}
            />
            <p className={styles.text15}>Back</p>
          </div>
          <div className={styles.button8}>
            <p className={styles.text16}>Continue</p>
            <img
              src="../image/mo9z18qj-v9bf0v8.svg"
              className={styles.container17}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Component;
