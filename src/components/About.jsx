import Sheet from './Sheet.jsx'

// Page « À propos » : sources des données et licences (mention exigée par l'ODbL).
export default function About({ ref }) {
  return (
    <Sheet ref={ref} label="À propos">
      <div className="about">
        <p>
          Subwaydex vous aide à collectionner les 321 stations du métro parisien. Vos visites
          sont sauvegardées en ligne (Supabase), liées à un compte anonyme ou à votre email.
          Aucun suivi.
        </p>
        <h2>Sources des données</h2>
        <ul>
          <li>
            Stations, coordonnées et tracés des lignes : © Île-de-France Mobilités, licence ODbL.
          </li>
          <li>Limites des arrondissements : © Ville de Paris, licence ODbL.</li>
          <li>Seine et boulevard périphérique : © contributeurs OpenStreetMap, licence ODbL.</li>
          <li>
            Dates, histoires et anecdotes : rédigées d’après Wikipédia (articles des stations),
            licence CC BY-SA.
          </li>
          <li>Polices Instrument Sans et Instrument Serif : licence SIL Open Font License.</li>
        </ul>
        <p className="about-note">
          Les données de la carte, dérivées de ces sources, sont elles aussi diffusées sous
          licence ODbL (opendatacommons.org/licenses/odbl).
        </p>
      </div>
    </Sheet>
  )
}
