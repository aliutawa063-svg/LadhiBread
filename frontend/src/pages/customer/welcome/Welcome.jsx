// import { Link } from "react-router-dom";
// import "./Welcome.css";

// function Welcome() {
//   return (
//     <div className="welcome-page">
//       <div className="welcome-overlay"></div>

//       <div className="welcome-content">
//         <div className="welcome-brand">
//           <div className="welcome-logo">
//             🍞
//           </div>

//           <h1>LadhiBread</h1>

//           <p>Fresh Bread, Right to Your Door</p>
//         </div>

//         <div className="welcome-bottom">
//           <Link to="/register" className="welcome-button">
//             Get Started
//           </Link>

//           <p className="welcome-login">
//             Already have an account?
//             <Link to="/login"> Log In</Link>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Welcome;

import { Link } from "react-router-dom";
import "./Welcome.css";

function Welcome() {
  return (
    <div className="welcome-page">
      <div className="welcome-card">

        <div className="welcome-image">
          <div className="welcome-image-overlay"></div>

          <div className="welcome-brand">
            <div className="welcome-logo">
              🍞
            </div>

            <h1>LadhiBread</h1>

            <p>Fresh Bread, Right to Your Door</p>
          </div>
        </div>

        <div className="welcome-bottom">
          <div className="welcome-curve"></div>

          <div className="welcome-actions">
            <Link to="/register" className="welcome-button">
              Get Started
            </Link>

            <p className="welcome-login">
              Already have an account?
              <Link to="/login"> Log In</Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Welcome;