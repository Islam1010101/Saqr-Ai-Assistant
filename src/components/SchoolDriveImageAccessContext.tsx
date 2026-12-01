import React,{createContext,useContext} from 'react';

export type SchoolDriveImageAccess = {
  driveAccessToken:string|null;
  onDriveAccessError:()=>void;
};

const SchoolDriveImageAccessContext=createContext<SchoolDriveImageAccess>({
  driveAccessToken:null,
  onDriveAccessError:()=>{},
});

export const SchoolDriveImageAccessProvider=SchoolDriveImageAccessContext.Provider;
export const useSchoolDriveImageAccess=()=>useContext(SchoolDriveImageAccessContext);
