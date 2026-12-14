import catBooks from "../assets/cat-books.jpg";
import catElectronics from "../assets/cat-electronics.jpg";
import catFurniture from "../assets/cat-furniture.jpg";
import catClothing from "../assets/cat-clothing.jpg";
import catAccessories from "../assets/cat-accessories.jpg";
import catSports from "../assets/cat-sports.jpg";
import catOthers from "../assets/cat-others.jpg";

export const CATEGORY_DETAILS = [
  {
    name: "Books",
    image: catBooks,
    subtitle: "Textbooks, notes & exam guides"
  },
  {
    name: "Electronics",
    image: catElectronics,
    subtitle: "Laptops, calculators & audio"
  },
  {
    name: "Furniture",
    image: catFurniture,
    subtitle: "Study desks, chairs & storage"
  },
  {
    name: "Clothing",
    image: catClothing,
    subtitle: "Campus wear, hoodies & formals"
  },
  {
    name: "Accessories",
    image: catAccessories,
    subtitle: "Backpacks, watches & everyday carry"
  },
  {
    name: "Sports",
    image: catSports,
    subtitle: "Fitness gear, rackets & outdoor"
  },
  {
    name: "Others",
    image: catOthers,
    subtitle: "Instruments, drafting kits & more"
  }
];

export const CATEGORY_IMAGE_MAP = Object.fromEntries(
  CATEGORY_DETAILS.map((item) => [item.name, item.image])
);
