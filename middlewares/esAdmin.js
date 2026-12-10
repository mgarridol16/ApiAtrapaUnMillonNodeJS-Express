export const esAdmin = (req, res, next) => {
    if (!Array.isArray(req.roles) || !req.roles.includes('Admin') || req.roles.includes('User')){
        return res.status(403).json({'msg':'No es posible el acceso como admin.'})
    }
    console.log(req.idToken + " accediendo como admin...");
    next();
}
