'use client';

// From Uiverse.io by anand_4957 - https://uiverse.io/anand_4957/moody-ladybug-99
// MIT License, Copyright (c) anand_4957 (Anand Kotadiya)

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function GlobalLoader() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, [pathname]);

  if (!loading) return null;

  return (
    <div className="ka-global-loader" role="status" aria-label="Loading">
      <div className="ka-loader">
        <span>
          <span></span><span></span><span></span><span></span>
        </span>
        <div className="ka-loader-base">
          <span></span>
          <div className="ka-loader-face"></div>
        </div>
      </div>
      <div className="ka-longfazers">
        <span></span><span></span><span></span><span></span>
      </div>
      <style jsx global>{`
        .ka-global-loader {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(12px);
          background: rgba(0, 0, 0, 0.6);
          overflow: hidden;
        }
        .ka-loader {
          position: absolute;
          top: 50%;
          margin-left: -50px;
          left: 50%;
          animation: ka-speeder 0.4s linear infinite;
        }
        .ka-loader > span {
          height: 5px;
          width: 35px;
          background: #fff;
          position: absolute;
          top: -19px;
          left: 60px;
          border-radius: 2px 10px 1px 0;
        }
        .ka-loader-base span {
          position: absolute;
          width: 0;
          height: 0;
          border-top: 6px solid transparent;
          border-right: 100px solid #fff;
          border-bottom: 6px solid transparent;
        }
        .ka-loader-base span:before {
          content: "";
          height: 22px;
          width: 22px;
          border-radius: 50%;
          background: #fff;
          position: absolute;
          right: -110px;
          top: -16px;
        }
        .ka-loader-base span:after {
          content: "";
          position: absolute;
          width: 0;
          height: 0;
          border-top: 0 solid transparent;
          border-right: 55px solid #fff;
          border-bottom: 16px solid transparent;
          top: -16px;
          right: -98px;
        }
        .ka-loader-face {
          position: absolute;
          height: 12px;
          width: 20px;
          background: #fff;
          border-radius: 20px 20px 0 0;
          transform: rotate(-40deg);
          right: -125px;
          top: -15px;
        }
        .ka-loader-face:after {
          content: "";
          height: 12px;
          width: 12px;
          background: #fff;
          right: 4px;
          top: 7px;
          position: absolute;
          transform: rotate(40deg);
          transform-origin: 50% 50%;
          border-radius: 0 0 0 2px;
        }
        .ka-loader > span > span:nth-child(1),
        .ka-loader > span > span:nth-child(2),
        .ka-loader > span > span:nth-child(3),
        .ka-loader > span > span:nth-child(4) {
          width: 30px;
          height: 1px;
          background: #fff;
          position: absolute;
          animation: ka-fazer1 0.2s linear infinite;
        }
        .ka-loader > span > span:nth-child(2) {
          top: 3px;
          animation: ka-fazer2 0.4s linear infinite;
        }
        .ka-loader > span > span:nth-child(3) {
          top: 1px;
          animation: ka-fazer3 0.4s linear infinite;
          animation-delay: -1s;
        }
        .ka-loader > span > span:nth-child(4) {
          top: 4px;
          animation: ka-fazer4 1s linear infinite;
          animation-delay: -1s;
        }
        @keyframes ka-fazer1 {
          0% { left: 0; }
          100% { left: -80px; opacity: 0; }
        }
        @keyframes ka-fazer2 {
          0% { left: 0; }
          100% { left: -100px; opacity: 0; }
        }
        @keyframes ka-fazer3 {
          0% { left: 0; }
          100% { left: -50px; opacity: 0; }
        }
        @keyframes ka-fazer4 {
          0% { left: 0; }
          100% { left: -150px; opacity: 0; }
        }
        @keyframes ka-speeder {
          0% { transform: translate(2px, 1px) rotate(0deg); }
          10% { transform: translate(-1px, -3px) rotate(-1deg); }
          20% { transform: translate(-2px, 0px) rotate(1deg); }
          30% { transform: translate(1px, 2px) rotate(0deg); }
          40% { transform: translate(1px, -1px) rotate(1deg); }
          50% { transform: translate(-1px, 3px) rotate(-1deg); }
          60% { transform: translate(-1px, 1px) rotate(0deg); }
          70% { transform: translate(3px, 1px) rotate(-1deg); }
          80% { transform: translate(-2px, -1px) rotate(1deg); }
          90% { transform: translate(2px, 1px) rotate(0deg); }
          100% { transform: translate(1px, -2px) rotate(-1deg); }
        }
        .ka-longfazers {
          position: absolute;
          width: 100%;
          height: 100%;
        }
        .ka-longfazers span {
          position: absolute;
          height: 2px;
          width: 20%;
          background: #fff;
        }
        .ka-longfazers span:nth-child(1) {
          top: 20%;
          animation: ka-lf 0.6s linear infinite;
          animation-delay: -5s;
        }
        .ka-longfazers span:nth-child(2) {
          top: 40%;
          animation: ka-lf2 0.8s linear infinite;
          animation-delay: -1s;
        }
        .ka-longfazers span:nth-child(3) {
          top: 60%;
          animation: ka-lf3 0.6s linear infinite;
        }
        .ka-longfazers span:nth-child(4) {
          top: 80%;
          animation: ka-lf4 0.5s linear infinite;
          animation-delay: -3s;
        }
        @keyframes ka-lf {
          0% { left: 200%; }
          100% { left: -200%; opacity: 0; }
        }
        @keyframes ka-lf2 {
          0% { left: 200%; }
          100% { left: -200%; opacity: 0; }
        }
        @keyframes ka-lf3 {
          0% { left: 200%; }
          100% { left: -100%; opacity: 0; }
        }
        @keyframes ka-lf4 {
          0% { left: 200%; }
          100% { left: -100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
}
