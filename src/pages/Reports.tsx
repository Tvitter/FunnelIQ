import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { FileText, Download, Filter, Calendar, Upload, Plus, CheckCircle2 } from 'lucide-react';

export function Reports() {
  const [reports, setReports] = useState([
    { id: 1, name: 'Monthly Conversion Summary', date: 'Mar 1, 2026', type: 'PDF', size: '2.4 MB' },
    { id: 2, name: 'Campaign Performance Q1', date: 'Feb 28, 2026', type: 'XLSX', size: '1.8 MB' },
    { id: 3, name: 'User Drop-off Analysis', date: 'Feb 15, 2026', type: 'PDF', size: '4.2 MB' },
  ]);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsImporting(true);
      
      // Simulate processing
      setTimeout(() => {
        const newReport = {
          id: Date.now(),
          name: file.name.replace(/\.[^/.]+$/, ""),
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          type: 'CSV',
          size: `${(file.size / 1024 / 1024).toFixed(1)} MB`
        };
        
        setReports([newReport, ...reports]);
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }, 1500);
    }
  };

  return (
    <div className="space-y-12">
      <section className="flex justify-between items-end">
        <div>
          <h1 className="text-5xl font-black tracking-tighter uppercase mb-2">
            <span className="text-primary italic font-serif lowercase text-2xl block mb-1">the</span>
            REPORTS / ARCHIVE
          </h1>
          <p className="text-black/40 text-xs font-bold tracking-widest uppercase">
            Download and manage your analytical exports
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept=".csv" 
            className="hidden" 
          />
          <button 
            onClick={handleImportClick}
            disabled={isImporting}
            className="bg-black text-white px-6 py-3 rounded-xl font-bold text-xs tracking-widest flex items-center gap-2 hover:bg-primary transition-all uppercase disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isImporting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Import CSV
              </>
            )}
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4">
        {reports.map((report, i) => (
          <motion.div
            key={report.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-black/5 flex items-center justify-between group hover:border-primary/20 transition-all"
          >
            <div className="flex items-center gap-6">
              <div className="w-12 h-12 bg-black/5 rounded-xl flex items-center justify-center text-black/40 group-hover:text-primary transition-colors">
                {report.type === 'CSV' ? <CheckCircle2 className="w-6 h-6 text-emerald-500" /> : <FileText className="w-6 h-6" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold uppercase tracking-tight">{report.name}</h3>
                  {report.type === 'CSV' && (
                    <span className="text-[8px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded font-black uppercase tracking-tighter">Imported</span>
                  )}
                </div>
                <div className="flex items-center gap-4 text-[10px] text-black/40 font-bold uppercase tracking-widest mt-1">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {report.date}</span>
                  <span>{report.type}</span>
                  <span>{report.size}</span>
                </div>
              </div>
            </div>
            <button className="p-3 bg-black text-white rounded-lg hover:bg-primary transition-colors">
              <Download className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
