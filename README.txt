DASHBOARD WEB - GESTIONE SPESE PERSONALI

Contenuto del progetto:
- index.html
- style.css
- script.js

COME USARE IL PROGETTO
1. Apri il file index.html nel browser.
2. Compila il form con descrizione, importo, categoria e data.
3. Premi "Aggiungi spesa".
4. Usa i filtri per cercare o filtrare le spese.
5. Usa i pulsanti "Modifica" ed "Elimina" per gestire ogni voce.

FUNZIONALITÀ IMPLEMENTATE
- Dashboard responsive con Bootstrap 5.3
- Form di inserimento spesa
- Validazione dei campi
- Aggiunta dinamica al DOM senza ricaricare la pagina
- Modifica di una spesa usando il form principale
- Eliminazione di una spesa
- Riepilogo generale con:
  - totale complessivo
  - numero totale spese
  - spesa più alta (bonus)
- Filtro per categoria
- Ricerca per descrizione
- Ordinamento per data/importo (bonus)
- Salvataggio in localStorage (bonus)

GIT - ESEMPI DI COMMIT CONSIGLIATI
1. git init
2. git add .
3. git commit -m "Struttura iniziale HTML della dashboard"
4. git commit -m "Aggiunto stile base con Bootstrap e CSS personalizzato"
5. git commit -m "Implementata logica aggiunta spese e render dinamico"
6. git commit -m "Aggiunte funzioni di modifica ed eliminazione"
7. git commit -m "Implementati filtri, ricerca e rifiniture finali"

NOTA
Il progetto usa anche localStorage come bonus facoltativo.
Se vuoi rimuoverlo, basta eliminare le parti relative a:
- localStorage.getItem(...)
- saveToLocalStorage()
