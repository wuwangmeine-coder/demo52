import React from 'react';

import styles from './index.module.scss';

const Component = () => {
  return (
    <div className={styles.htmlBody}>
      <div className={styles.asideSideNavBar}>
        <div className={styles.container4}>
          <img src="../image/mojaofah-2tqnou5.svg" className={styles.container} />
          <div className={styles.container3}>
            <div className={styles.heading1}>
              <p className={styles.text}>Epitome</p>
            </div>
            <div className={styles.container2}>
              <p className={styles.text2}>AI Assistant</p>
            </div>
          </div>
        </div>
        <div className={styles.buttonMargin}>
          <div className={styles.button}>
            <img
              src="../image/mojaofah-4aclyes.svg"
              className={styles.container5}
            />
            <p className={styles.text3}>New Chat</p>
          </div>
        </div>
        <div className={styles.nav}>
          <div className={styles.link}>
            <img
              src="../image/mojaofah-2dqjw0d.svg"
              className={styles.container6}
            />
            <p className={styles.text4}>Recent Chats</p>
          </div>
          <div className={styles.link2}>
            <img
              src="../image/mojaofah-nur3aao.svg"
              className={styles.container6}
            />
            <p className={styles.text5}>Archived</p>
          </div>
          <div className={styles.link3}>
            <img
              src="../image/mojaofah-1ki4c8w.svg"
              className={styles.container7}
            />
            <p className={styles.text6}>Shared Items</p>
          </div>
        </div>
        <div className={styles.margin}>
          <div className={styles.link4}>
            <img
              src="../image/mojaofah-1u4jhrf.svg"
              className={styles.container8}
            />
            <p className={styles.text7}>Help</p>
          </div>
        </div>
      </div>
      <div className={styles.mainContentCanvas}>
        <div className={styles.container19}>
          <div className={styles.heading2}>
            <p className={styles.text8}>Welcome, Meihua</p>
          </div>
          <div className={styles.container18}>
            <div className={styles.container9}>
              <p className={styles.text9}>How can I help you today?</p>
            </div>
            <div className={styles.textarea}>
              <p className={styles.messageEpitome}>Message Epitome...</p>
              <div className={styles.container12}>
                <div className={styles.button2}>
                  <img
                    src="../image/mojaofah-91e0swm.svg"
                    className={styles.container10}
                  />
                </div>
                <div className={styles.button3}>
                  <img
                    src="../image/mojaofah-4w3qe07.svg"
                    className={styles.container11}
                  />
                </div>
              </div>
            </div>
            <div className={styles.container17}>
              <div className={styles.button4}>
                <img
                  src="../image/mojaofah-bi1zr1y.svg"
                  className={styles.container13}
                />
                <p className={styles.text10}>Learn</p>
              </div>
              <div className={styles.button5}>
                <img
                  src="../image/mojaofah-jnmz8ln.svg"
                  className={styles.container14}
                />
                <p className={styles.text11}>Code</p>
              </div>
              <div className={styles.button6}>
                <img
                  src="../image/mojaofah-m7z731d.svg"
                  className={styles.container15}
                />
                <p className={styles.text12}>Create</p>
              </div>
              <div className={styles.button7}>
                <img
                  src="../image/mojaofah-96q7vip.svg"
                  className={styles.container16}
                />
                <p className={styles.text13}>Write</p>
              </div>
              <div className={styles.button8}>
                <img
                  src="../image/mojaofah-edbzjdc.svg"
                  className={styles.container16}
                />
                <p className={styles.text14}>Life stuff</p>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.container21}>
          <div className={styles.button9}>
            <img
              src="../image/mojaofah-rqsh4a1.svg"
              className={styles.container20}
            />
          </div>
          <div className={styles.button9}>
            <img
              src="../image/mojaofah-0xm8fuf.svg"
              className={styles.container20}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Component;
