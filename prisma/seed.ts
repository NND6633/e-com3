import { PrismaClient } from "../app/generated/prisma";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Start seeding...");

  // =======================
  // 1️⃣ Seed Users
  // =======================
  const users = await prisma.userP.createMany({
    data: [
      { name: "Alice Nguyen", email: "alice@example.com", password: "123456" },
      { name: "Bob Tran", email: "bob@example.com", password: "654321" },
      { name: "Charlie Le", email: "charlie@example.com", password: "abcdef" },
    ],
  });
  console.log(`✅ Seeded ${users.count} users`);

  const allUsers = await prisma.userP.findMany();
  const alice = allUsers[0];
  const bob = allUsers[1];

  // =======================
  // 2️⃣ Seed Products
  // =======================
  const products = await prisma.product.createMany({
    data: [
      {
        name: "T-shirt Basic",
        description: "Soft cotton T-shirt with a classic fit",
        price: 12.99,
        imageUrl: "https://www.google.com/url?sa=i&url=https%3A%2F%2Fclassicfella.com%2Fproducts%2Fstructured-t-shirt-white%3Fsrsltid%3DAfmBOoqON4_iygIfngtTsxRZsUt_0ags1RA4qSWtfF3ILuxdlOfkfZn4&psig=AOvVaw12Hs88jCS9hRXOF0FBL2w_&ust=1761111825993000&source=images&cd=vfe&opi=89978449&ved=0CBIQjRxqFwoTCMDnuv3KtJADFQAAAAAdAAAAABAE",
      },
      {
        name: "Jeans Slim Fit",
        description: "Dark blue slim-fit jeans",
        price: 39.99,
        imageUrl: "https://www.google.com/aclk?sa=L&ai=DChsSEwja8ZGQy7SQAxWHM4MDHfpaI8QYACICCAEQCRoCc2Y&co=1&ase=2&gclid=CjwKCAjwu9fHBhAWEiwAzGRC_0lg1ODKHjhQQO3bucDoeEJEnF1FSpuqeRHdIzz-Kkr8ro7C--HR-hoC1JAQAvD_BwE&cid=CAASugHkaBzxRQiXmU4OshJBK_hv4ujO4CSqp56_crYxEBo_UkfBMDqkPU9CXlTpo4gucsov9wPtWbCKcePPExvakTO8PG6tqJRSufRqMxtDjXolCIxRJEfcRgE9fGIP9pMjq8b919-aFDPZzV-ZTXK9EzwLH4AV0uzCXr3ILkS2HX0gRIGGy335lVH1mRBiN0N9_J_6pplmejlSzHz5aBLmnn_a7ae3GmwYa15BH-ZuC15nkn60r2CeEyNmZuI&cce=2&category=acrcp_v1_32&sig=AOD64_1Ov7mXP-Z5I4XSM7QJkvNmnPyb0Q&ctype=5&q=&nis=4&ved=2ahUKEwiK_42Qy7SQAxVv4zgGHYMnFxYQ9aACKAB6BAgFEC8&adurl=",
      },
      {
        name: "Hoodie Oversize",
        description: "Warm hoodie with large front pocket",
        price: 29.99,
        imageUrl: "https://www.google.com/aclk?sa=L&ai=DChsSEwiYjNWfy7SQAxXqo2YCHRupLf0YACICCAEQBhoCc20&co=1&ase=2&gclid=CjwKCAjwu9fHBhAWEiwAzGRC_xBldGPsgj1FvBawSuVD-LLftGejBq5wUbqssLgjvLTvfaw8oLe4jRoC6NIQAvD_BwE&cid=CAASlwHkaH4Z9xbft6msOrPsxci_swfLTCWEmO26pI6A6qQSbcbIMfYkSsTALBwwiNyR3FRh8s2p0EGYCbSpJ-iC_dySyVMD5pZW1jGspXkeMgM7U_OcUbSgrj1xyYsqf8lCD8b-v9BeuzU_B5lTg9dMYPoF_FdRQCg3v_CAFrde8y1CX1gY2_AZeomjDHvcO0uKy6lVEIeaJruV&cce=2&category=acrcp_v1_32&sig=AOD64_2wEx0aCHgpUU5ImR4su3gPRYshIQ&ctype=5&q=&nis=4&ved=2ahUKEwijzM-fy7SQAxXawjgGHYwLLFMQwg8oAXoECAQQHA&adurl=",
      },
    ],
  });
  console.log(`✅ Seeded ${products.count} products`);

  const allProducts = await prisma.product.findMany();

  // =======================
  // 3️⃣ Seed Cart Items
  // =======================
  await prisma.cartItem.createMany({
    data: [
      {
        userId: alice.id,
        productId: allProducts[0].id,
        quantity: 2,
      },
      {
        userId: alice.id,
        productId: allProducts[1].id,
        quantity: 1,
      },
      {
        userId: bob.id,
        productId: allProducts[2].id,
        quantity: 3,
      },
    ],
  });
  console.log("✅ Seeded cart items");

  // =======================
  // 4️⃣ Seed Orders
  // =======================
  const order1 = await prisma.order.create({
    data: {
      userId: alice.id,
      totalAmount: 65.97,
      status: "unpaid",
      items: {
        create: [
          {
            productId: allProducts[0].id,
            quantity: 2,
            price: 12.99,
          },
          {
            productId: allProducts[2].id,
            quantity: 1,
            price: 29.99,
          },
        ],
      },
    },
  });

  const order2 = await prisma.order.create({
    data: {
      userId: bob.id,
      totalAmount: 79.98,
      status: "paid",
      items: {
        create: [
          {
            productId: allProducts[1].id,
            quantity: 2,
            price: 39.99,
          },
        ],
      },
    },
  });
  console.log(`✅ Seeded 2 orders (IDs: ${order1.id}, ${order2.id})`);

  console.log("🌱 Seeding finished.");
}

// Run seed
main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Error seeding database:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
