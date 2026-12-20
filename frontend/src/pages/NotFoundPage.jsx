import { Link } from 'react-router-dom';

export default function NotFoundPage({ message = 'Sidan du letar efter finns inte.' }) {
  return (
    <div className="container narrow center not-found">
      <p className="not-found__code">404</p>
      <h1>Hoppsan!</h1>
      <p>{message}</p>
      <Link to="/" className="btn">Till startsidan</Link>
    </div>
  );
}
