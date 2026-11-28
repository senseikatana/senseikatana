---
title: Redissenyar l'editor en què els enginyers de camp realment confien
description: Reduir el temps mitjà d'informe d'11 minuts a 4 reconstruint l'editor de notes al voltant de la sincronització offline-first, no afegint funcions a sobre.
client: Fieldnote
year: 2025
role: Dissenyador de producte principal
timeline: 14 setmanes
team: 2 enginyers, 1 PM
readingTime: 6
tags:
  - Disseny de producte
  - Operacions de camp
  - Offline-first
cover: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=1400'
testimonial:
  quote: Ningú de l'equip pensa ja en l'editor, que és exactament la idea. Simplement funciona, fins i tot sense cobertura.
  author: Marcus Boyle, Engineering Lead a Fieldnote
results:
  - value: 4 min
    label: Temps mitjà d'informe, abans 11
  - value: 92%
    label: Adopció al camp en un trimestre
  - value: '0'
    label: Informes perduts per connexions caigudes des del llançament
---

## El problema

Els enginyers de Fieldnote omplen informes d'inspecció des de llocs amb cobertura irregular: la base d'un aerogenerador, la sala de màquines d'un soterrani, la cabina d'un camió entre parades. L'editor existent sincronitzava a cada pulsació, així que una connexió caiguda no només aturava el desat, el descartava en silenci. Els tiquets de suport preguntant "on és el meu informe?" superaven totes les altres categories juntes.

## El que vam provar primer

La solució òbvia era una cua de reintents més llarga i un indicador de "desant…" que fos honest sobre l'estat de la connexió. Es va llançar en una setmana i va empitjorar el problema: els enginyers miraven un spinner que no es resolia mai i acabaven tancant la pestanya igualment. L'editor havia de deixar de tractar la xarxa com una dependència, no millorar la seva manera de disculpar-se'n.

## La reconstrucció

Ara cada informe s'escriu primer a l'emmagatzematge local i se sincronitza en segon pla quan hi ha connexió, sense que la interfície es bloquegi mai. Els conflictes —dos enginyers editant el mateix informe després d'un tall de senyal— es resolen amb una fusió a nivell de camp i una revisió manual només quan el mateix camp va canviar als dos costats, una cosa que va resultar prou rara com per no necessitar resolució per endavant.

## El resultat

Tres mesos després del llançament, el temps mitjà d'informe havia baixat d'11 minuts a 4, i l'adopció a les colles de camp que havien tornat en silenci al paper es va recuperar del tot. Des d'aleshores no s'ha perdut cap informe per una connexió caiguda.
