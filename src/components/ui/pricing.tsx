/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, Star } from 'lucide-react';
import confetti from 'canvas-confetti';
import NumberFlow from '@number-flow/react';

export interface PricingPlan {
  name: string;
  price: string;
  yearlyPrice: string;
  period: string;
  features: string[];
  description: string;
  buttonText: string;
  href: string;
  isPopular: boolean;
}

export interface PricingProps {
  plans?: PricingPlan[];
  eyebrow?: string;
  title?: string;
  description?: string;
}

const DEFAULT_LEGACY_PLANS: PricingPlan[] = [
  {
    name: 'SINGLE CLUB',
    price: '220',
    yearlyPrice: '176',
    period: 'per month',
    features: [
      'Full home club floor access',
      'Unlimited signature group classes',
      'Cedar sauna & steam rooms',
      '2 complimentary coaching intros',
      'Digital training & progress app',
    ],
    description: 'Ideal for dedicated members training at their flagship home club.',
    buttonText: 'Apply for Single Club',
    href: '#contact',
    isPopular: false,
  },
  {
    name: 'ALL ACCESS',
    price: '310',
    yearlyPrice: '248',
    period: 'per month',
    features: [
      'Access to all 100+ Legacy clubs',
      'Unlimited strength & conditioning studios',
      'Priority class & coach booking',
      'Quarterly movement screening',
      '2 monthly guest passes',
      'Nutrition & supplement discounts',
      'Full locker & towel service',
    ],
    description: 'Our most chosen plan for unrestricted training across every city.',
    buttonText: 'Apply for All Access',
    href: '#contact',
    isPopular: true,
  },
  {
    name: 'DESTINATION',
    price: '420',
    yearlyPrice: '336',
    period: 'per month',
    features: [
      'Everything in All Access',
      'Global flagship & rooftop clubs',
      'Dedicated private coach check-ins',
      'Priority 1:1 session scheduling',
      '4 monthly guest passes',
      'Complimentary laundry & gear locker',
      'VIP member events & workshops',
    ],
    description: 'Built for athletes who demand total flexibility and white-glove access.',
    buttonText: 'Apply for Destination',
    href: '#contact',
    isPopular: false,
  },
];

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true,
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return isDesktop;
}

declare global {
  interface Window {
    openLegacyModal?: (type: string, extra?: Record<string, string>) => void;
  }
}

export function Pricing({
  plans = DEFAULT_LEGACY_PLANS,
  eyebrow = 'Membership Plans',
  title = 'All-In-One Access.',
  description = 'Choose the membership tier that fits your training.\nEvery plan includes full floor access, signature classes, and digital tracking.',
}: PricingProps) {
  const [isMonthly, setIsMonthly] = useState(true);
  const isDesktop = useIsDesktop();
  const switchRef = useRef<HTMLButtonElement>(null);

  const handleToggle = () => {
    const nextAnnual = isMonthly;
    setIsMonthly(!nextAnnual);
    if (nextAnnual && switchRef.current) {
      const rect = switchRef.current.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;

      confetti({
        particleCount: 55,
        spread: 65,
        origin: {
          x: x / window.innerWidth,
          y: y / window.innerHeight,
        },
        colors: ['#E05A14', '#FF8A4C', '#141414', '#F4D8C6'],
        ticks: 200,
        gravity: 1.15,
        decay: 0.94,
        startVelocity: 30,
        shapes: ['circle'],
      });
    }
  };

  const handlePlanClick = (plan: PricingPlan) => {
    const planLabel = `${plan.name} (${isMonthly ? 'Monthly' : 'Annual'})`;
    if (window.openLegacyModal) {
      window.openLegacyModal('trial', { plan: planLabel });
      return;
    }
    if (window.jumpToSelector) {
      window.jumpToSelector(plan.href);
      return;
    }
    document.querySelector(plan.href)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full max-w-[1240px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
      <div className="text-center space-y-4 mb-10 sm:mb-12">
        <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-[#E05A14]">
          {eyebrow}
        </p>
        <h2
          className="text-4xl sm:text-5xl md:text-[58px] font-black tracking-[-0.03em] leading-[1.02] text-[#141414] uppercase"
          style={{ fontFamily: '"Bebas Neue", "Montserrat", system-ui, sans-serif' }}
        >
          {title}
        </h2>
        <p className="text-[#524C45] text-base sm:text-lg whitespace-pre-line max-w-[620px] mx-auto leading-relaxed">
          {description}
        </p>
      </div>

      {/* Billing Toggle with confetti burst on Annual */}
      <div className="flex items-center justify-center gap-3.5 mb-12 sm:mb-16">
        <span
          onClick={() => isMonthly || handleToggle()}
          className={`text-sm font-bold cursor-pointer transition-colors ${
            isMonthly ? 'text-[#141414]' : 'text-[#141414]/45'
          }`}
        >
          Monthly
        </span>

        <button
          ref={switchRef}
          type="button"
          role="switch"
          aria-checked={!isMonthly}
          aria-label="Toggle annual billing"
          onClick={handleToggle}
          className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A14] focus-visible:ring-offset-2 ${
            !isMonthly ? 'bg-[#E05A14]' : 'bg-[#141414]/22'
          }`}
        >
          <span
            className={`pointer-events-none block h-5.5 w-5.5 rounded-full bg-white shadow-md transition-transform duration-300 ${
              !isMonthly ? 'translate-x-6' : 'translate-x-0.5'
            }`}
          />
        </button>

        <span
          onClick={() => !isMonthly || handleToggle()}
          className={`text-sm font-bold cursor-pointer transition-colors ${
            !isMonthly ? 'text-[#141414]' : 'text-[#141414]/55'
          }`}
        >
          Annual billing <span className="text-[#E05A14]">(Save 20%)</span>
        </span>
      </div>

      {/* 3-Card Perspective Pricing Grid */}
      <div
        className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-4 items-stretch"
        style={{ perspective: '1200px' }}
      >
        {plans.map((plan, index) => {
          const isLeft = index === 0;
          const isRight = index === 2;
          return (
            <motion.div
              key={plan.name}
              initial={{ y: 40, opacity: 0.92 }}
              whileInView={
                isDesktop
                  ? {
                      y: plan.isPopular ? -18 : 0,
                      opacity: 1,
                      x: isRight ? -20 : isLeft ? 20 : 0,
                      scale: isLeft || isRight ? 0.94 : 1.0,
                      rotateY: isLeft ? 8 : isRight ? -8 : 0,
                    }
                  : { y: 0, opacity: 1, scale: 1 }
              }
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.9,
                type: 'spring',
                stiffness: 110,
                damping: 26,
                delay: index * 0.08,
                opacity: { duration: 0.45 },
              }}
              className={`relative flex flex-col rounded-2xl p-6 sm:p-7 text-center bg-white transition-shadow duration-300 ${
                plan.isPopular
                  ? 'border-2 border-[#E05A14] shadow-[0_24px_60px_rgba(224,90,20,0.16),0_8px_20px_rgba(0,0,0,0.06)] z-10'
                  : 'border border-[#141414]/12 shadow-[0_14px_38px_rgba(0,0,0,0.06)] z-0 md:mt-4'
              } ${isLeft ? 'origin-right' : isRight ? 'origin-left' : ''}`}
            >
              {plan.isPopular && (
                <div className="absolute top-0 right-0 bg-[#E05A14] py-1 px-3 rounded-bl-xl rounded-tr-[14px] flex items-center gap-1 shadow-sm">
                  <Star className="text-white h-3.5 w-3.5 fill-current" />
                  <span className="text-white text-[11px] font-extrabold uppercase tracking-[0.12em]">
                    Popular
                  </span>
                </div>
              )}

              <div className="flex-1 flex flex-col">
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#524C45]">
                  {plan.name}
                </p>

                <div className="mt-5 flex items-baseline justify-center gap-x-1.5">
                  <span className="text-5xl sm:text-[54px] font-black tracking-[-0.03em] text-[#141414] tabular-nums">
                    <NumberFlow
                      value={isMonthly ? Number(plan.price) : Number(plan.yearlyPrice)}
                      format={{
                        style: 'currency',
                        currency: 'USD',
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0,
                      }}
                      transformTiming={{
                        duration: 500,
                        easing: 'ease-out',
                      }}
                      willChange
                    />
                  </span>
                  <span className="text-xs sm:text-sm font-semibold tracking-wide text-[#524C45]">
                    / {plan.period}
                  </span>
                </div>

                <p className="mt-1 text-xs font-medium text-[#706960]">
                  {isMonthly ? 'billed monthly' : 'billed annually (20% off)'}
                </p>

                <ul className="mt-6 gap-2.5 flex flex-col text-left">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-[#2A2622]">
                      <Check className="h-4 w-4 text-[#E05A14] mt-0.5 shrink-0 stroke-[2.6]" />
                      <span className="leading-snug">{feature}</span>
                    </li>
                  ))}
                </ul>

                <hr className="w-full my-6 border-[#141414]/10" />

                <div className="mt-auto">
                  <button
                    type="button"
                    onClick={() => handlePlanClick(plan)}
                    className={`w-full h-11 rounded-full text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.11em] transition-all duration-300 cursor-pointer border ${
                      plan.isPopular
                        ? 'bg-[#E05A14] text-white border-[#E05A14] hover:bg-white hover:text-[#E05A14] shadow-[0_10px_24px_rgba(224,90,20,0.32)] hover:shadow-[0_10px_24px_rgba(224,90,20,0.16)]'
                        : 'bg-[#141414] text-white border-[#141414] hover:bg-white hover:text-[#141414] hover:border-[#141414]'
                    }`}
                  >
                    {plan.buttonText}
                  </button>
                  <p className="mt-4 text-xs leading-5 text-[#66605A]">{plan.description}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
