import { useContext } from 'react';
import { JobsDataContext } from './JobsDataContext';

export const useJobsData = () => {
  const context = useContext(JobsDataContext);
  if (!context) {
    throw new Error('useJobsData must be used within a JobsDataProvider');
  }
  return context;
};