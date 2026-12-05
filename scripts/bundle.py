#!/usr/bin/env python3
"""Packt src/ (index.html + css + js) in eine einzelne HTML-Datei für Vorschau/Artifacts. Aufruf: python3 scripts/bundle.py [ziel]"""
import re,sys,os
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","src")
html=open(os.path.join(root,"index.html"),encoding="utf-8").read()
html=re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">',lambda m:"<style>\n"+open(os.path.join(root,m.group(1)),encoding="utf-8").read()+"\n</style>",html)
html=re.sub(r'<script src="(js/[^"]+)"></script>',lambda m:"<script>\n"+open(os.path.join(root,m.group(1)),encoding="utf-8").read()+"\n</script>",html)
out=sys.argv[1] if len(sys.argv)>1 else os.path.join(root,"..","dist","evil-os.single.html")
os.makedirs(os.path.dirname(out),exist_ok=True);open(out,"w",encoding="utf-8").write(html);print("geschrieben:",out,len(html),"Bytes")
