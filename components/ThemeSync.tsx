"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isAppRoute } from "@/lib/routes";

export type ThemeMode="light"|"system"|"dark";

const valid=(value:unknown):value is ThemeMode=>value==="light"||value==="system"||value==="dark";

export function applyTheme(mode:ThemeMode){
  document.documentElement.dataset.theme=mode;
  try{localStorage.setItem("zenfy-theme",mode);}catch{}
}

function storedTheme():ThemeMode{
  try{
    const local=localStorage.getItem("zenfy-theme");
    if(valid(local))return local;
  }catch{}
  const cookie=document.cookie.match(/(?:^|;\s*)zenfy-theme=([^;]+)/)?.[1];
  return valid(cookie)?cookie:"system";
}

/**
 * Aplica o tema (claro/escuro/sistema) somente na área logada.
 * No site institucional o atributo data-theme é removido e a classe
 * `site-public` mantém o visual do novo site.
 */
export default function ThemeSync(){
  const pathname=usePathname();
  const app=isAppRoute(pathname);
  /** O painel do cliente tem visual escuro próprio. */
  const portal=!!pathname?.startsWith("/cliente");

  useEffect(()=>{
    const root=document.documentElement;
    if(!app){
      delete root.dataset.theme;
      root.classList.add("site-public");
      return;
    }
    root.classList.remove("site-public");
    root.dataset.theme=portal?"dark":storedTheme();
  },[app,portal]);

  useEffect(()=>{
    if(!app||portal)return;
    let active=true;
    fetch("/api/theme",{cache:"no-store",credentials:"include"})
      .then(async response=>{
        if(!response.ok)return null;
        return response.json();
      })
      .then(data=>{
        const theme=data?.theme;
        if(active&&valid(theme))applyTheme(theme);
      })
      .catch(()=>null);
    return()=>{active=false;};
  },[app,portal]);

  return null;
}
