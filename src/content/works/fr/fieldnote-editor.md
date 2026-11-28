---
title: Refondre l'éditeur auquel les ingénieurs de terrain font vraiment confiance
description: Réduire le temps moyen de rapport de 11 minutes à 4 en reconstruisant l'éditeur de notes autour d'une synchronisation offline-first, plutôt qu'en ajoutant des fonctionnalités par-dessus.
client: Fieldnote
year: 2025
role: Product designer principal
timeline: 14 semaines
team: 2 ingénieurs, 1 PM
readingTime: 6
tags:
  - Design produit
  - Opérations terrain
  - Offline-first
cover: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=1400'
testimonial:
  quote: Plus personne dans l'équipe ne pense à l'éditeur, et c'est exactement le but. Il fonctionne, même hors réseau.
  author: Marcus Boyle, Engineering Lead chez Fieldnote
results:
  - value: 4 min
    label: Temps moyen de rapport, contre 11 auparavant
  - value: 92%
    label: Adoption terrain en un trimestre
  - value: '0'
    label: Rapports perdus à cause d'une connexion coupée depuis le lancement
---

## Le problème

Les ingénieurs de Fieldnote remplissent des rapports d'inspection depuis des sites à la couverture irrégulière : la base d'une éolienne, une salle des machines en sous-sol, la cabine d'un camion entre deux arrêts. L'éditeur existant synchronisait à chaque frappe, si bien qu'une connexion coupée ne se contentait pas de mettre l'enregistrement en pause : elle le perdait silencieusement. Les tickets de support demandant « où est passé mon rapport ? » dépassaient toutes les autres catégories réunies.

## Ce que nous avons essayé d'abord

La correction évidente était une file de relances plus longue et un indicateur « enregistrement… » qui reste honnête sur l'état de la connexion. Livré en une semaine, cela a aggravé le problème : les ingénieurs regardaient un spinner qui ne se terminait jamais, puis fermaient l'onglet quand même. L'éditeur devait cesser de traiter le réseau comme une dépendance, pas mieux s'excuser de sa présence.

## La reconstruction

Désormais, chaque rapport s'écrit d'abord dans le stockage local et se synchronise en arrière-plan dès qu'une connexion existe, sans que l'interface n'attende jamais. Les conflits — deux ingénieurs qui modifient le même rapport après une coupure de réseau — se résolvent par une fusion au niveau du champ et une revue manuelle uniquement lorsque le même champ a changé des deux côtés, ce qui s'est révélé assez rare pour ne pas nécessiter de solution en amont.

## Le résultat

Trois mois après le lancement, le temps moyen de rapport était passé de 11 minutes à 4, et l'adoption dans les équipes terrain revenues discrètement au papier s'est entièrement rétablie. Aucun rapport n'a été perdu à cause d'une connexion coupée depuis.
