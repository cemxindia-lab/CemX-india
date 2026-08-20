import React, { useState } from 'react';
import { 
  ShieldCheck, 
  FlaskConical, 
  CheckCircle2, 
  FileText, 
  Download, 
  Award, 
  BarChart, 
  Gauge, 
  Sparkles,
  Printer,
  Microscope,
  Check
} from 'lucide-react';
import { PlantInfo } from '../types';

interface QualityLabSectionProps {
  plants: PlantInfo[];
}

export const QualityLabSection: React.FC<QualityLabSectionProps> = ({ plants }) => {
  const [selectedPlantId, setSelectedPlantId] = useState<string>(plants[0]?.id || 'plant-manipal');
  const [certGrade, setCertGrade] = useState<string>('M40 ArmaCrete Structural');
  const [certBatchNo, setCertBatchNo] = useState<string>('MNP-260819-09A');
  const [certClient, setCertClient] = useState<string>('Larsen & Toubro Ltd');

  const selectedPlant = plants.find(p => p.id === selectedPlantId) || plants[0];

  const handlePrintCertificate = () => {
    window.print();
  };

  return (
    <div className="py-12 bg-slate-950 text-white" id="quality-lab-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30 uppercase tracking-wider">
            NABL Accredited Quality Assurance
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mt-2">
            Rigorous Concrete Quality & Testing Protocol
          </h2>
          <p className="text-sm sm:text-base text-slate-400 mt-2">
            Every batch poured across our 6 plants undergoes 7-day and 28-day compressive strength verification, digital slump testing, and moisture analysis in strict compliance with Bureau of Indian Standards (BIS).
          </p>
        </div>

        {/* 4 Pillars of CemX Quality */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold">
              <FlaskConical className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-black text-white">IS 516 Compressive Strength</h4>
            <p className="text-xs text-slate-400">
              150mm³ concrete test cubes cast per batch; cured in temperature-controlled water baths at 27°C ± 2°C.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
              <Gauge className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-black text-white">IS 1199 Slump & Workability</h4>
            <p className="text-xs text-slate-400">
              Fresh workability checked using standard slump cones and flow tables for SCC mixes before dispatch.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <Microscope className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-black text-white">IS 383 Aggregate Testing</h4>
            <p className="text-xs text-slate-400">
              Sieve grading, silt content, flakiness index, and moisture compensation calibrated daily in SCADA.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-black text-white">ISO 9001 & QCI Certified</h4>
            <p className="text-xs text-slate-400">
              Certified Ready Mix Concrete batching operations with computerized weigh-batching load cells.
            </p>
          </div>
        </div>

        {/* Interactive Quality Test Certificate Generator Preview */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <span className="text-[10px] font-mono uppercase text-orange-400 font-bold block">
                Official Document Preview
              </span>
              <h3 className="text-xl font-black text-white">
                Live Batch Test Certificate (IS 456 / IS 4926 Compliance)
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePrintCertificate}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" /> Print / Save PDF
              </button>
            </div>
          </div>

          {/* Certificate Config Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs">
            <div>
              <label className="block text-slate-400 font-bold mb-1">Testing Plant</label>
              <select
                value={selectedPlantId}
                onChange={(e) => setSelectedPlantId(e.target.value)}
                className="w-full p-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none"
              >
                {plants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1">Concrete Mix Grade</label>
              <input
                type="text"
                value={certGrade}
                onChange={(e) => setCertGrade(e.target.value)}
                className="w-full p-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1">Client Name</label>
              <input
                type="text"
                value={certClient}
                onChange={(e) => setCertClient(e.target.value)}
                className="w-full p-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Printable Certificate Template Box */}
          <div className="bg-slate-950 border-2 border-slate-700 rounded-2xl p-6 sm:p-8 text-slate-100 font-sans shadow-inner space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-orange-500 pb-4">
              <div>
                <div className="flex items-baseline">
                  <span className="text-2xl font-black tracking-tight text-white">CemX</span>
                  <span className="text-2xl font-extrabold text-orange-500 ml-0.5">india</span>
                </div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                  A United Readymix Concrete Venture • Quality Assurance Division
                </div>
                <div className="text-xs text-slate-300 mt-1">{selectedPlant.address}</div>
              </div>

              <div className="text-right mt-3 sm:mt-0 font-mono text-xs">
                <div className="text-emerald-400 font-bold">CERTIFICATE ID: QC-2026-{selectedPlant.shortName.substring(0,3)}-8841</div>
                <div className="text-slate-400 text-[10px]">Issue Date: {new Date().toLocaleDateString('en-GB')}</div>
                <div className="text-slate-400 text-[10px]">NABL Accredited Lab Ref: TC-8492</div>
              </div>
            </div>

            {/* Test Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase block">Client Name</span>
                <span className="font-bold text-white">{certClient}</span>
              </div>
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase block">Design Mix Grade</span>
                <span className="font-bold text-orange-400">{certGrade}</span>
              </div>
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase block">Slump Measured</span>
                <span className="font-bold text-white font-mono">135 ± 15 mm</span>
              </div>
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase block">Water-Cement Ratio</span>
                <span className="font-bold text-white font-mono">0.34 (Actual)</span>
              </div>
            </div>

            {/* Compressive Strength Results Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-800">
                <thead className="bg-slate-900 text-slate-300 font-bold border-b border-slate-800">
                  <tr>
                    <th className="p-2.5">Cube ID</th>
                    <th className="p-2.5">Curing Age</th>
                    <th className="p-2.5">Weight (kg)</th>
                    <th className="p-2.5">Crushing Load (kN)</th>
                    <th className="p-2.5">Compressive Strength (N/mm²)</th>
                    <th className="p-2.5">Specified Target (MPa)</th>
                    <th className="p-2.5">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 font-mono">
                  <tr>
                    <td className="p-2.5 text-white font-bold">CB-01</td>
                    <td className="p-2.5 text-slate-300">7 Days</td>
                    <td className="p-2.5 text-slate-300">8.21 kg</td>
                    <td className="p-2.5 text-slate-300">742.5 kN</td>
                    <td className="p-2.5 text-amber-400 font-bold">33.0 N/mm² (82.5%)</td>
                    <td className="p-2.5 text-slate-400">≥ 26.0 MPa</td>
                    <td className="p-2.5 text-emerald-400 font-bold">PASS</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 text-white font-bold">CB-02</td>
                    <td className="p-2.5 text-slate-300">7 Days</td>
                    <td className="p-2.5 text-slate-300">8.24 kg</td>
                    <td className="p-2.5 text-slate-300">758.2 kN</td>
                    <td className="p-2.5 text-amber-400 font-bold">33.7 N/mm² (84.2%)</td>
                    <td className="p-2.5 text-slate-400">≥ 26.0 MPa</td>
                    <td className="p-2.5 text-emerald-400 font-bold">PASS</td>
                  </tr>
                  <tr className="bg-slate-900/50">
                    <td className="p-2.5 text-white font-bold">CB-03</td>
                    <td className="p-2.5 text-slate-300">28 Days (Projected)</td>
                    <td className="p-2.5 text-slate-300">8.26 kg</td>
                    <td className="p-2.5 text-slate-300">1,118.0 kN</td>
                    <td className="p-2.5 text-emerald-400 font-bold">49.6 N/mm² (124%)</td>
                    <td className="p-2.5 text-slate-400">≥ 40.0 MPa</td>
                    <td className="p-2.5 text-emerald-400 font-bold">EXCEEDS SPEC</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Quality Sign-off */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-t border-slate-800 pt-4 text-xs">
              <div className="text-slate-400">
                <span>Certified by: </span>
                <strong className="text-white">{selectedPlant.manager.name}</strong>
                <span className="block text-[10px]">Head Quality Controller, CemXindia ReadyMix</span>
              </div>

              <div className="flex items-center gap-2 mt-3 sm:mt-0">
                <span className="px-3 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold text-xs flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> IS 456:2000 Conforming
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
