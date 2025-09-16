export default function isAuthenticated(req, res, next) {
    if (req.session.user) {
        return next(); 
    }
    req.session.returnTo = req.originalUrl;
    if (!req.path.startsWith('/login') && !req.path.startsWith('/register')) {
        return res.redirect('/login');
    }
    next(); 
}
