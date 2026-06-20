import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="py-4 text-center text-xs text-slate-500 border-t border-slate-900 bg-[#090d16] mt-auto">
      <p>&copy; {new Date().getFullYear()} SmartScamDetect. Protected by AI scanning engine.</p>
    </footer>
  );
};
