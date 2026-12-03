import React from 'react';
import { X, ShieldCheck, HelpCircle, FileText } from 'lucide-react';

interface LegalModalProps {
  type: 'faq' | 'privacy' | 'terms' | null;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ type, onClose }) => {
  if (!type) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto">
      <div className="bg-white f1-card-frame max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-8 text-[#15151E]">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-800 p-1 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {type === 'faq' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                FREQUENTLY ASKED QUESTIONS
              </span>
            </div>

            <h3 className="font-display text-3xl font-black uppercase italic">
              Track & Venue Guide
            </h3>

            <div className="space-y-4 text-xs sm:text-sm text-neutral-600 font-normal">
              <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200">
                <h4 className="font-bold text-neutral-900 text-base mb-1">
                  What is the length of the go-karting track?
                </h4>
                <p>
                  Our asphalt circuit measures up to 500 metres in length, featuring challenging hairpin corners, high-speed straights, and technical chicanes.
                </p>
              </div>

              <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200">
                <h4 className="font-bold text-neutral-900 text-base mb-1">
                  How many laps do I get in a typical session?
                </h4>
                <p>
                  A typical sprint run consists of approximately 5 to 6 laps, according to official venue guidelines. Double heats are also available.
                </p>
              </div>

              <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200">
                <h4 className="font-bold text-neutral-900 text-base mb-1">
                  What are the height and age requirements for each kart?
                </h4>
                <p>
                  • <strong>Raptor Solo Kart (7 BHP):</strong> Minimum height 4.5 feet, recommended for ages 13+.<br />
                  • <strong>Kid Junior Kart (6 BHP):</strong> Height between 4.0 and 4.5 feet, ages 6 to 12 years.<br />
                  • <strong>Twin Kart (7 BHP):</strong> Adult driver above 18 years and above 5 feet tall, child passenger between 3 and 4 feet tall.
                </p>
              </div>

              <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200">
                <h4 className="font-bold text-neutral-900 text-base mb-1">
                  What should I wear for karting?
                </h4>
                <p>
                  Enclosed footwear (sneakers/sports shoes) is mandatory. Loose garments, dupattas, trailing scarves, or high heels are strictly prohibited for mechanical safety.
                </p>
              </div>

              <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200">
                <h4 className="font-bold text-neutral-900 text-base mb-1">
                  Does karting run when it rains?
                </h4>
                <p>
                  No. For driver safety, karting is strictly prohibited on wet or damp tracks. Sessions resume once the asphalt surface is verified 100% dry by track marshals.
                </p>
              </div>
            </div>
          </div>
        )}

        {type === 'privacy' && (
          <div className="space-y-5 text-xs sm:text-sm text-neutral-600">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                DATA PROTECTION POLICY
              </span>
            </div>

            <h3 className="font-display text-3xl font-black uppercase italic text-[#15151E]">
              Privacy Policy
            </h3>

            <p>
              At <strong>KART 2 CAFÉ</strong> (Survey No. 222, Mantapa, Jigani Hobli, Bannerghatta Road, Bengaluru – 560083), we respect your privacy and protect your personal information.
            </p>

            <h4 className="font-bold text-neutral-900 text-base pt-2">Information Collected</h4>
            <p>
              We collect details you provide when booking karting sessions, reserving dining tables, or submitting event inquiries—including your name, phone number, email address, driver roster names, and special requests.
            </p>

            <h4 className="font-bold text-neutral-900 text-base pt-2">Use of Information</h4>
            <p>
              Information is utilized strictly for track registration, dispatching pit pass references, communicating schedule updates, verifying safety eligibility, and catering management. We do not sell or trade your personal data to third parties.
            </p>

            <h4 className="font-bold text-neutral-900 text-base pt-2">Contact</h4>
            <p>
              For data inquiries or deletion requests, contact our privacy officer at <a href="mailto:support@kart2cafe.in" className="text-[#E10600] underline">support@kart2cafe.in</a>.
            </p>
          </div>
        )}

        {type === 'terms' && (
          <div className="space-y-5 text-xs sm:text-sm text-neutral-600">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                CIRCUIT REGULATIONS
              </span>
            </div>

            <h3 className="font-display text-3xl font-black uppercase italic text-[#15151E]">
              Terms of Track Entry & Indemnity
            </h3>

            <p>
              All guests entering the track facility at Kart 2 Café agree to adhere strictly to the following terms and safety instructions:
            </p>

            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Driver Eligibility:</strong> Drivers must meet all published height, age, and apparel restrictions before boarding any kart.
              </li>
              <li>
                <strong>Inherent Motorsport Risk:</strong> Motorsport carries inherent physical risks. Drivers participate at their own risk and must follow track marshal flag commands immediately.
              </li>
              <li>
                <strong>Prohibited Conduct:</strong> Reckless bumping, intentional ramming, driving in reverse, or driving under the influence of alcohol or substances results in immediate disqualification with no refund.
              </li>
              <li>
                <strong>Weather Protocol:</strong> If rainfall occurs, all sessions are temporarily suspended. Registered tickets will be rescheduled for the next available dry track session.
              </li>
            </ul>
          </div>
        )}

        <div className="pt-6 border-t border-neutral-200 mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-[#111111] hover:bg-neutral-800 text-white font-racing uppercase tracking-wider text-sm rounded cursor-pointer"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
};
