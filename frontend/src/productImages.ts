const productImages: Record<string, string> = {
    "aero": "/images/products/chocolate-aero.jpg",
    "bar one": "/images/products/chocolate-bar-one.png",
    "dairy milk": "/images/products/chocolate-dairy-milk.jpg",
    "kitkat": "/images/products/chocolate-kitkat.png",
    "lunch bar": "/images/products/chocolate-lunch-bar.png",
    "assorted sweet mix": "/images/products/assorted-sweets.jpg",
    "chupa chups": "/images/products/chupa-chups.jpg",
    "gummy bears": "/images/products/gummy-bears.jpg",
    "gummy worms": "/images/products/gummy-worms.jpg",
    "jelly babies": "/images/products/jelly-babies.jpg",
    "oreo biscuits": "/images/products/oreo-biscuits.webp",
    "pink marshmallows": "/images/products/pink-marshmallows.jpg",
    "rainbow lollipops": "/images/products/rainbow-lollipops.jpg",
    "romany creams": "/images/products/romany-creams.png",
    "sour sweets": "/images/products/sour-sweets.jpg",
    "wine gums": "/images/products/wine-gums.jpg"
};

const packagedProducts = new Set([
    "aero", "bar one", "dairy milk", "kitkat", "lunch bar",
    "chupa chups", "gummy bears", "jelly babies", "oreo biscuits",
    "pink marshmallows", "rainbow lollipops", "romany creams", "wine gums"
]);

export function getProductImage(category: string, name: string): string {
    const key = name.trim().toLowerCase();
    if (productImages[key]) return productImages[key];

    const value = `${category} ${name}`.toLowerCase();
    if (value.includes("chocolate")) return "/images/products/chocolates.jpg";
    if (value.includes("gumm") || value.includes("jelly")) return "/images/products/gummies.jpg";
    if (value.includes("lollipop")) return "/images/products/lollipops.jpg";
    if (value.includes("marshmallow")) return "/images/products/marshmallows.jpg";
    if (value.includes("biscuit") || value.includes("cookie")) return "/images/products/biscuits.jpg";
    return "/images/products/assorted-sweets.jpg";
}

export function isPackagedProduct(name: string): boolean {
    return packagedProducts.has(name.trim().toLowerCase());
}
