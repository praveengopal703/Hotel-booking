import React from 'react';
import Link from 'next/link';
import Head from 'next/head';
import Image from 'next/image';
import styles from '../styles/About.module.css';

const TEAM = [
  {
    name: 'Guest Experience Team',
    role: 'Hospitality & Guest Relations',
    initials: 'GE',
    exp: 'Dedicated to creating memorable stays',
  },
  {
    name: 'Culinary Team',
    role: 'Executive Dining',
    initials: 'CT',
    exp: 'Inspired by local and international cuisine',
  },
  {
    name: 'Wellness Team',
    role: 'Spa & Wellness',
    initials: 'SW',
    exp: 'Focused on relaxation and wellbeing',
  },
  {
    name: 'Hotel Operations',
    role: 'Hotel Management',
    initials: 'HM',
    exp: 'Committed to smooth daily operations',
  },
];

const VALUES = [
  {
    icon: '💎',
    title: 'Luxury',
    desc: 'Thoughtfully designed spaces and premium amenities for a comfortable stay.',
  },
  {
    icon: '🤝',
    title: 'Hospitality',
    desc: 'Friendly and personalized service from check-in to check-out.',
  },
  {
    icon: '🌱',
    title: 'Sustainability',
    desc: 'Responsible practices that help create a more sustainable hospitality experience.',
  },
  {
    icon: '⭐',
    title: 'Excellence',
    desc: 'We continuously improve our rooms, services, and guest experience.',
  },
];

const HIGHLIGHTS = [
  {
    value: '24/7',
    label: 'Guest Support',
  },
  {
    value: '3+',
    label: 'Room Categories',
  },
  {
    value: '100%',
    label: 'Guest Focus',
  },
  {
    value: '1',
    label: 'Exceptional Experience',
  },
];

export default function About() {
  return (
    <>
      <Head>
        <title>About Us — LUXY HOTEL</title>

        <meta
          name="description"
          content="Discover LUXY HOTEL — a modern luxury hotel focused on comfort, hospitality and memorable stays."
        />
      </Head>

      <div className={styles.page}>

        {/* HERO */}
        <section className={styles.hero}>
          <div className={styles.heroOverlay} />

          <div className={styles.heroContent}>
            <p className={styles.eyebrow}>
              Welcome to LUXY
            </p>

            <h1>
              About LUXY HOTEL
            </h1>

            <p className={styles.heroSubtitle}>
              A refined hotel experience designed around
              comfort, elegance and exceptional hospitality.
            </p>
          </div>
        </section>

        {/* STORY */}
        <section className={styles.storySection}>
          <div className="container">

            <div className={styles.storyGrid}>

              <div className={styles.storyText}>

                <p className={styles.overline}>
                  OUR STORY
                </p>

                <h2>
                  Comfort Meets Elegance
                </h2>

                <div
                  className="gold-divider"
                  style={{
                    margin: '16px 0 24px',
                  }}
                />

                <p>
                  LUXY HOTEL is built around a simple idea:
                  every stay should feel comfortable,
                  effortless and memorable.
                </p>

                <p>
                  From thoughtfully designed rooms and
                  relaxing spaces to attentive guest service,
                  every part of the experience is designed
                  to help you enjoy your time with us.
                </p>

                <p>
                  Whether you are travelling for business,
                  enjoying a family vacation or planning a
                  relaxing getaway, LUXY HOTEL gives you a
                  place to stay, relax and feel at home.
                </p>

                <Link
                  href="/rooms"
                  className="btn-primary"
                  style={{
                    display: 'inline-block',
                    marginTop: '24px',
                  }}
                >
                  Explore Our Rooms
                </Link>

              </div>

              <div className={styles.storyImageGrid}>

                <div
                  className={`${styles.storyImg} ${styles.storyImgLarge}`}
                >
                  <div className={styles.imgPlaceholder}>
                    <img src="/images/rooms/standard-room.svg" alt="Luxury hotel room" />
                    <span>Luxury Lobby</span>
                  </div>
                </div>

                <div className={styles.storyImg}>
                  <div
                    className={`${styles.imgPlaceholder} ${styles.imgPlaceholderDark}`}
                  >
                    <img src="/images/rooms/standard-room.svg" alt="Hotel pool and relaxation area" />
                    <span>Pool & Relaxation</span>
                  </div>
                </div>

                <div className={styles.storyImg}>
                  <div
                    className={`${styles.imgPlaceholder} ${styles.imgPlaceholderGold}`}
                  >
                    <img src="/images/rooms/standard-room.svg" alt="LUXY hotel dining area" />
                    <span>Fine Dining</span>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </section>

        {/* HIGHLIGHTS */}
        <section className={styles.valuesSection}>
          <div className="container">

            <div className={styles.valuesGrid}>
              {HIGHLIGHTS.map((item, index) => (
                <div
                  key={index}
                  className={styles.valueCard}
                >
                  <div className={styles.valueIcon}>
                    {item.value}
                  </div>

                  <h3>
                    {item.label}
                  </h3>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* VALUES */}
        <section className={styles.teamSection}>
          <div className="container">

            <div className="section-header">
              <h2>
                What We Believe In
              </h2>

              <div className="gold-divider" />

              <p>
                The principles behind the LUXY experience.
              </p>
            </div>

            <div className={styles.teamGrid}>

              {VALUES.map((value, index) => (
                <div
                  key={index}
                  className={styles.teamCard}
                >
                  <div className={styles.memberAvatar}>
                    {value.icon}
                  </div>

                  <h3>
                    {value.title}
                  </h3>

                  <p className={styles.memberExp}>
                    {value.desc}
                  </p>
                </div>
              ))}

            </div>

          </div>
        </section>

        {/* TEAM */}
        <section className={styles.valuesSection}>
          <div className="container">

            <div className="section-header">
              <h2>
                Our Team
              </h2>

              <div className="gold-divider" />

              <p>
                The people dedicated to making your stay
                comfortable and memorable.
              </p>
            </div>

            <div className={styles.valuesGrid}>

              {TEAM.map((member, index) => (
                <div
                  key={index}
                  className={styles.valueCard}
                >
                  <div className={styles.valueIcon}>
                    {member.initials}
                  </div>

                  <h3>
                    {member.name}
                  </h3>

                  <p>
                    {member.role}
                  </p>

                  <small>
                    {member.exp}
                  </small>
                </div>
              ))}

            </div>

          </div>
        </section>

        {/* CTA */}
        <section className={styles.ctaSection}>
          <div className="container">

            <h2>
              Ready for Your Next Stay?
            </h2>

            <p>
              Explore our rooms and find the perfect
              space for your trip.
            </p>

            <Link
              href="/rooms"
              className="btn-primary"
            >
              Explore Rooms
            </Link>

            <Link
              href="/contact"
              className="btn-secondary"
              style={{
                marginLeft: '12px',
              }}
            >
              Contact Us
            </Link>

          </div>
        </section>

      </div>
    </>
  );
}