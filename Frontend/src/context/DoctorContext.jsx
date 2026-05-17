import { createContext, useContext } from "react";

const DoctorContext = createContext(null);

export const DoctorProvider = ({ children }) => {
  return (
    <DoctorContext.Provider value={{}}>
      {children}
    </DoctorContext.Provider>
  );
};

export const useDoctor = () => {
  const context = useContext(DoctorContext);

  if (!context) {
    throw new Error("useDoctor must be used inside DoctorProvider");
  }

  return context;
};
