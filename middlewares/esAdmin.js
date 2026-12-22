export const esAdmin = (req, res, next) => {
    if (!Array.isArray(req.roles) || !req.roles.includes('ADMIN') || req.roles.includes('JUGADOR')){
        return res.status(403).json({'msg':'No es posible el acceso como admin.'})
    }
    console.log(req.idToken + " accediendo como admin...");
    next();
}
