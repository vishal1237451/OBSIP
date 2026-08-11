import React from 'react';
import { Check } from 'lucide-react';

export const Stepper = ({ currentStep, steps }) => {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'relative',
      margin: '1.5rem 0 2.5rem 0',
      padding: '0 1rem',
    }}>
      {/* Background connector line */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '2rem',
        right: '2rem',
        height: '3px',
        background: 'rgba(255, 255, 255, 0.1)',
        zIndex: 0,
      }} />

      {/* Progress connector line */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '2rem',
        width: `${((currentStep - 1) / (steps.length - 1)) * 90}%`,
        height: '3px',
        background: 'linear-gradient(90deg, #e63946, #f77f00)',
        transition: 'width 0.3s ease',
        zIndex: 0,
      }} />

      {steps.map((step, idx) => {
        const stepNum = idx + 1;
        const isCompleted = stepNum < currentStep;
        const isActive = stepNum === currentStep;

        return (
          <div key={idx} style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 1,
            gap: '0.4rem',
          }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              background: isCompleted ? '#06d6a0' : isActive ? 'linear-gradient(135deg, #e63946, #f77f00)' : '#1e293b',
              color: isCompleted || isActive ? 'white' : '#64748b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              border: isActive ? '3px solid rgba(230, 57, 70, 0.5)' : '1px solid rgba(255,255,255,0.1)',
              boxShadow: isActive ? '0 0 15px rgba(230, 57, 70, 0.4)' : 'none',
              transition: 'all 0.3s ease',
            }}>
              {isCompleted ? <Check size={20} /> : stepNum}
            </div>
            <span style={{
              fontSize: '0.8rem',
              fontWeight: isActive ? 700 : 500,
              color: isActive ? '#f8f9fa' : isCompleted ? '#06d6a0' : '#64748b',
              textAlign: 'center',
            }}>
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
};
