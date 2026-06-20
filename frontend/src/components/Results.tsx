export interface Country {
  name: string;
  capital: string;
  region: string;
  subregion: string;
  population: number;
  flag: string;
  language: string;
  currencies: string;
}

interface ResultProps {
  results: Country[];
}

const Results = ({ results }: ResultProps) => {
  return (
    <div>
      {results.map((result, index) => (
        <div key={result.name + index}>
          <h2>{result.name}</h2>
          <p>Capital: {result.capital}</p>
          <p>Region: {result.region}</p>
          <p>Subregion: {result.subregion}</p>
          <p>Population: {result.population}</p>
          <img src={result.flag} alt={result.name} />
        </div>
      ))}
    </div>
  );
};

export default Results;
