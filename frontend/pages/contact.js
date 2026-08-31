import React, { useState } from 'react';
import Head from 'next/head';
import styles from '../styles/Contact.module.css';

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    event.currentTarget.reset();
  };

  return (
    <>
      <Head>
        <title>Contact Us - LUXY HOTEL</title>
        <meta name="description" content="Contact the LUXY HOTEL guest experience team." />
      </Head>

      <main className={styles.page}>
        <section className={styles.hero}>
          <p className={styles.eyebrow}>We are here for you</p>
          <h1>Contact LUXY HOTEL</h1>
          <p>Questions about a stay, a room, or a special request? Our team would love to help.</p>
        </section>

        <section className={styles.content}>
          <div className={styles.contactInfo}>
            <p className={styles.overline}>GET IN TOUCH</p>
            <h2>Let us make your stay effortless.</h2>
            <p>Reach us directly or send a message and our guest experience team will respond as soon as possible.</p>
            <div className={styles.infoList}>
              <div><strong>Visit</strong><span>123 Luxury Lane, Mumbai 400001</span></div>
              <div><strong>Call</strong><span>+91 22 4567 8900</span></div>
              <div><strong>Email</strong><span>hello@luxyhotel.com</span></div>
              <div><strong>Available</strong><span>24 hours, every day</span></div>
            </div>
          </div>

          <form className={styles.form} onSubmit={handleSubmit}>
            <label>Name<input name="name" required /></label>
            <label>Email<input type="email" name="email" required /></label>
            <label>Subject<input name="subject" required /></label>
            <label>Message<textarea name="message" rows="5" required /></label>
            <button type="submit">Send Message</button>
            {submitted && <p className={styles.success} role="status">Thank you. Your message has been received.</p>}
          </form>
        </section>
      </main>
    </>
  );
}
