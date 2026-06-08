import {useState, useEffect, useRef} from 'react';
import './App.css';

function add_produit(setAfficherFormulaire, afficherFormulaire) {
  setAfficherFormulaire(!afficherFormulaire);
}

function push_produit(nouveauProduit, listProduits, setListProduits) {
  fetch('http://localhost:8000/produits', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(nouveauProduit)
  })
    .then((resp) => {
      if (!resp.ok) {
        throw new Error("Erreur lors de l'envoie des données");
      }
      return resp.json();
    })
    .then((resp) => setListProduits([...listProduits, resp]));
}

function App() {
  const [listProduits, setListProduits] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);

  const nomRef = useRef(null);
  const referenceRef = useRef(null);
  const quantiteRef = useRef(null);

  useEffect(() => {
    fetch('http://localhost:8000/produits', {method: 'GET'})
      .then((resp) => {
        if (!resp.ok) {
          throw new Error('Erreur lors de la récupération des données');
        }
        return resp.json();
      })
      .then((respData) => {
        setListProduits(respData);
        setChargement(false);
      })
      .catch((e) => {
        console.error('Error:', e);
        setChargement(false);
      });
  }, []);

  return (
    <div style={{padding: '20px', fontFamily: 'Arial'}}>
      {chargement ? (
        <div>
          <span>Entrain de charger...</span>
        </div>
      ) : (
        <>
          {afficherFormulaire && (
            <div
              className="modal-overlay"
              id="add_modal"
            >
              <div className="box">
                <h2>Ajouter un produit</h2>

                <div className="form-group">
                  <label>Nom du produit</label>
                  <input
                    type="text"
                    ref={nomRef}
                    placeholder="Ex: Rayonnage Mi-Lourd"
                  />
                </div>

                <div className="form-group">
                  <label>Référence</label>
                  <input
                    type="text"
                    ref={referenceRef}
                    placeholder="Ex: MAN-001"
                  />
                </div>

                <div className="form-group">
                  <label>Quantité initiale</label>
                  <input
                    type="number"
                    ref={quantiteRef}
                    min="0"
                    placeholder="0"
                  />
                </div>

                <div className="box-actions">
                  <button
                    className="btn-cancel"
                    onClick={() => setAfficherFormulaire(false)}
                  >
                    Annuler
                  </button>
                  <button
                    className="btn-submit"
                    onClick={() => {
                      const nouveauProduit = {
                        name: nomRef.current.value,
                        reference: referenceRef.current.value,
                        quantite: Number(quantiteRef.current.value)
                      };
                      push_produit(nouveauProduit, listProduits, setListProduits);
                    }}
                  >
                    Enregistrer
                  </button>
                </div>
              </div>
            </div>
          )}
          <table
            border="1"
            cellPadding="10"
            style={{width: '100%', borderCollapse: 'collapse'}}
          >
            <thead>
              <tr style={{backgroundColor: '#f2f2f2'}}>
                <th>ID</th>
                <th>Nom du produit</th>
                <th>Référence</th>
                <th>Quantité</th>
              </tr>
            </thead>
            <tbody id="db_elements">
              {listProduits.map((produit) => (
                <tr key={produit.id}>
                  <td>{produit.id}</td>
                  <td>{produit.name}</td>
                  <td>{produit.reference}</td>
                  <td>{produit.quantite}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            className="button add_button"
            onClick={() => add_produit(setAfficherFormulaire, afficherFormulaire)}
          >
            +
          </button>
        </>
      )}
    </div>
  );
}

export default App;
