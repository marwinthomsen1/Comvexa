"use client";
import { useRef } from "react";
import Link from "next/link";
import { DesignPreview } from "./design-preview";
import { Icon } from "@/components/ui/icon";
export function ConnectedDemo() {
  const stage = useRef(null);
  function move(event) {
    if (
      !window.matchMedia(
        "(hover: hover) and (prefers-reduced-motion: no-preference)",
      ).matches
    )
      return;
    const box = event.currentTarget.getBoundingClientRect();
    stage.current.style.setProperty(
      "--pointer-x",
      `${((event.clientX - box.left) / box.width - 0.5) * 10}px`,
    );
    stage.current.style.setProperty(
      "--pointer-y",
      `${((event.clientY - box.top) / box.height - 0.5) * 8}px`,
    );
  }
  function resetMotion() {
    stage.current?.style.setProperty("--pointer-x", "0px");
    stage.current?.style.setProperty("--pointer-y", "0px");
  }
  return (
    <>
      <section className="creative-hero wrap" aria-labelledby="hero-title">
        <div className="creative-hero-copy entrance entrance-one">
          <span className="creative-pill">
            <Icon name="spark" />
            The Creative Design Platform
          </span>
          <h1 id="hero-title">
            Create once.
            <br />
            <span className="gradient-text">Use everywhere.</span>
          </h1>
          <p className="hero-support">
            Turn one idea into posters, social posts, stories, and flyers — all
            connected and easy to update.
          </p>
          <div className="hero-buttons">
            <Link className="button" href="/dashboard">
              Start Creating Free <Icon name="arrow" />
            </Link>
            <a className="button button-outline" href="#how-it-works">
              <span className="play-icon" aria-hidden="true">
                ▶
              </span>
              See How It Works
            </a>
          </div>
          <p className="preview-caption">
            Comvexa Beta · Explore the studio as we continue improving it.
          </p>
          <div className="hero-benefits">
            <div>
              <span className="benefit-symbol bolt" aria-hidden="true">
                ϟ
              </span>
              <span>
                <strong>Connected Designs</strong>
                <small>One update. Every format.</small>
              </span>
            </div>
            <div>
              <Icon name="layers" />
              <span>
                <strong>Design Packages</strong>
                <small>A coordinated creative set.</small>
              </span>
            </div>
            <div>
              <Icon name="spark" />
              <span>
                <strong>Free Design Tools</strong>
                <small>Planned, without watermarks.</small>
              </span>
            </div>
          </div>
        </div>
        <div
          ref={stage}
          className="showcase-stage entrance entrance-two"
          onPointerMove={move}
          onPointerLeave={resetMotion}
        >
          <div className="showcase-orbit" aria-hidden="true" />
          <div className="showcase-glow" aria-hidden="true" />
          <span className="showcase-rays" aria-hidden="true">
            ╲│╱
          </span>
          <div className="showcase-card showcase-main">
            <DesignPreview concept="fashion" format="portrait" priority />
          </div>
          <div className="showcase-card showcase-facebook">
            <DesignPreview concept="travel" />
          </div>
          <div className="showcase-card showcase-story">
            <DesignPreview concept="birthday" format="story" />
          </div>
          <div className="showcase-card showcase-flyer">
            <DesignPreview concept="food" format="portrait" />
          </div>
          <span className="showcase-disclaimer">
            CREATIVE POSSIBILITIES · EXAMPLE DESIGNS
          </span>
        </div>
      </section>
      <section id="connected" className="creative-starts wrap entrance entrance-three" aria-labelledby="starts-title">
        <div className="creative-starts-intro">
          <span className="creative-pill"><Icon name="spark" /> A place for every idea</span>
          <h2 id="starts-title">What will you <span className="gradient-text">create today?</span></h2>
          <p>Start with a blank canvas, find a template you love, or bring a whole collection together.</p>
        </div>
        <div className="creative-starts-grid">
          {[
            {title:'Make it yours',description:'A fresh canvas for your next big idea.',href:'/dashboard/start',concept:'fashion',label:'Start a design'},
            {title:'Find your starting point',description:'Explore editable designs and add your own touch.',href:'/dashboard/templates',concept:'travel',label:'Browse templates'},
            {title:'Think bigger',description:'Create a coordinated set for your story.',href:'/dashboard/packages',concept:'food',label:'Create a design package'},
          ].map(item=><Link className="creative-start-card" key={item.href} href={item.href}>
            <div className="creative-start-preview" aria-hidden="true"><DesignPreview concept={item.concept} format="portrait" /></div>
            <div><h3>{item.title}</h3><p>{item.description}</p><span>{item.label} <Icon name="arrow" /></span></div>
          </Link>)}
        </div>
      </section>
    </>
  );
}
