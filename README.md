# Mental Math

Sito statico per allenare il calcolo mentale a tempo (stile drill da colloquio quant):
https://alessiomartini.github.io/mental-math/

- **Classica**: 120 s, addizioni (2–100) + (2–100), moltiplicazioni (2–12) × (2–100), sottrazioni e divisioni come operazioni inverse. La risposta giusta passa da sola alla prossima.
- **Altre modalità**: tabelline, tabelline estese (2–20), decimali, numeri grandi, oppure personalizzata (operazioni, intervalli, cifre decimali, durata).
- **Statistiche automatiche**: ogni domanda viene salvata (tempo, errori di battitura) nel `localStorage` del browser. Niente account; Esporta/Importa JSON per backup o per cambiare dispositivo.
- **Percorso a passi**: ogni operazione è divisa in 21 passi, dai fatti a memoria (tabelline, somme a 1 cifra) ai riporti grandi; per ogni passo tempo (media pesata nel tempo, ± errore standard), livello raggiunto e allenamento; il ★ indica il prossimo passo. Radar delle abilità in secondi per domanda con i livelli di riferimento (Principiante, Intermedio, Avanzato, Pro).
- **Allenamento automatico**: 30 domande mescolate scelte dai propri dati (soprattutto il prossimo passo di ogni operazione e i passi più lenti, un po' di ripasso), senza limite di tempo; punteggio = indice delle abilità come nel test.
- **Battitura**: 60 s in cui si riscrive il numero mostrato (1–4 cifre); nelle statistiche il tempo di battitura per numero di cifre accanto al tempo delle risposte della stessa lunghezza. Salvata a parte (`ty` nei dati), fuori dalle statistiche delle domande.
- **Gruppi di domande**: le domande raggruppate in tanti modi sovrapposti (operazione, passo, tipo come ×7 o addizioni con 2 riporti, lunghezza del risultato), ognuno con un'etichetta di difficoltà da verde a rosso (tempo rispetto alla propria media, a parità di difficoltà del passo) e un allenamento mirato. La stessa etichetta è nella tabella delle modalità.

## Avviare in locale

```
python -m http.server 8768
```

poi http://localhost:8768. Test della logica: `node test.js`.

## File

- `core.js`: generazione delle domande, tag, controllo risposta, statistiche per passo e per gruppo (niente DOM).
- `app.js`: interfaccia, partita, salvataggio, statistiche.
- `tools/`: script Python per analizzare un export (`python -X utf8 tools/analisi_riporti.py <export.json>`); gli export restano fuori dal repo.
- `notes-widget.js`: box Feedback condiviso (copia identica da `site-notes`).
