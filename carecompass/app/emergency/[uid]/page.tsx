import type { Metadata } from "next";
import { db } from "@/lib/firebase";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { isValidFirestoreId } from "@/lib/apiSecurity";
import { ShieldAlert, Phone, Droplet, User, AlertCircle, Activity, Pill } from "lucide-react";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

interface Props {
  params: Promise<{
    uid: string;
  }>;
}

function sanitizeTelHref(contact: unknown): string | null {
  if (typeof contact !== "string") return null;
  const cleaned = contact.replace(/[^0-9+\-()\s]/g, "").trim();
  return cleaned.length >= 3 ? `tel:${cleaned}` : null;
}

export default async function EmergencyPublicPage({ params }: Props) {
  const { uid } = await params;

  if (!isValidFirestoreId(uid)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white px-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Emergency Info Not Found</h1>
          <p className="text-gray-400">Invalid emergency profile identifier.</p>
        </div>
      </div>
    );
  }

  let data = null;

  // 1. Try new nested structure
  const newRef = doc(db, "users", uid, "emergency_profile", "profile");
  const newSnap = await getDoc(newRef);
  if (newSnap.exists()) {
    data = newSnap.data();
  } else {
    // 2. Try legacy doc in emergency_profile
    const legacyDoc1 = await getDoc(doc(db, "emergency_profile", uid));
    if (legacyDoc1.exists()) {
      data = legacyDoc1.data();
    } else {
      // 3. Try legacy doc in emergency_profiles
      const legacyDoc2 = await getDoc(doc(db, "emergency_profiles", uid));
      if (legacyDoc2.exists()) {
        data = legacyDoc2.data();
      } else {
        // 4. Try legacy query
        const legacyQ = query(collection(db, "emergency_profiles"), where("userId", "==", uid));
        const legacySnap = await getDocs(legacyQ);
        if (!legacySnap.empty) {
          data = legacySnap.docs[0].data();
        }
      }
    }
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white px-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Emergency Info Not Found</h1>
          <p className="text-gray-400">No emergency profile available.</p>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-8">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-rose-500/30 bg-gradient-to-b from-slate-900 via-slate-900 to-rose-950/60 text-white shadow-[0_30px_90px_-20px_rgba(244,63,94,0.35)] p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-24 w-56 h-56 rounded-full bg-rose-500/20 blur-3xl" />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between mb-6 pb-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-500/20 border border-rose-400/30 flex items-center justify-center text-rose-400">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight">Emergency Medical ID</h1>
              <p className="text-slate-400 text-xs">CareCompass Responder Pass</p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-500 text-white font-extrabold text-sm shadow-lg shadow-rose-500/30">
            <Droplet className="w-3.5 h-3.5 fill-current" />
            {data.bloodGroup || "N/A"}
          </div>
        </div>

        {/* Medical Info */}
        <div className="relative z-10 space-y-3 text-sm">
          <Info icon={<User className="w-4 h-4 text-slate-400" />} label="Patient Name" value={data.name} />
          <Info icon={<AlertCircle className="w-4 h-4 text-rose-400" />} label="Known Allergies" value={data.allergies} />
          <Info icon={<Activity className="w-4 h-4 text-amber-400" />} label="Medical Conditions" value={data.conditions} />
          <Info icon={<Pill className="w-4 h-4 text-blue-400" />} label="Current Medications" value={data.medications} />
          <Info icon={<Phone className="w-4 h-4 text-emerald-400" />} label="Emergency Contact" value={data.contact} />
        </div>

        {/* Call Button */}
        {(() => {
          const telHref = sanitizeTelHref(data.contact);
          return telHref ? (
            <div className="relative z-10 mt-7">
              <a
                href={telHref}
                className="w-full inline-flex items-center justify-center gap-2 bg-white text-slate-950 hover:bg-rose-50 font-bold px-6 py-3.5 rounded-2xl shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all text-sm"
              >
                <Phone className="w-4 h-4 text-rose-600" />
                Call Emergency Contact
              </a>
            </div>
          ) : null;
        })()}
      </div>
    </div>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value?: string }) {
  return (
    <div className="bg-white/[0.05] border border-white/[0.08] rounded-2xl p-3.5 flex items-start gap-3">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div>
        <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">{label}</p>
        <p className="font-semibold text-white mt-0.5">{value || "None listed"}</p>
      </div>
    </div>
  );
}
