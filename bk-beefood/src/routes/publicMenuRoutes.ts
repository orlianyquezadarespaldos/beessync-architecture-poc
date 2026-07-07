/**
 * @file Public routes that render enterprise menus for table QR codes.
 * @author Orliany Quezada
 */
import { Router } from 'express';
import { Dish } from '../modules/dish/model';
import { DishMenu } from '../modules/dishMenu/model';
import { Enterprise } from '../modules/enterprise/model';
import { Menu } from '../modules/menu/model';
import { activeQuery } from '../modules/shared/service';
import { RestaurantTable } from '../modules/table/model';

export const publicMenuRoutes = Router();

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Renders a public HTML menu for an enterprise.
 *
 * @param req - Express request with `enterpriseId` and optional `tableId`.
 * @param res - Express response that receives the rendered menu HTML or an error status.
 * @returns A promise that resolves after sending the HTML document.
 */
publicMenuRoutes.get('/enterprises/:enterpriseId/menu', async (req, res) => {
  const { enterpriseId } = req.params;
  const { tableId } = req.query;
  const enterprise = await Enterprise.findOne(activeQuery({ _id: enterpriseId }));

  if (!enterprise) {
    res.status(404).send('Empresa no encontrada');
    return;
  }

  const table = typeof tableId === 'string'
    ? await RestaurantTable.findOne(activeQuery({ _id: tableId, enterprise_id: enterprise._id }))
    : null;
  const menus = await Menu.find(activeQuery({ enterprise_id: enterprise._id })).sort({ name: 1 });
  const menuIds = menus.map((menu) => menu._id);
  const relations = await DishMenu.find({ menu_id: { $in: menuIds } });
  const dishIds = relations.map((relation) => relation.dishId);
  const dishes = await Dish.find(activeQuery({ _id: { $in: dishIds } })).sort({ name: 1 });
  const dishById = new Map(dishes.map((dish) => [String(dish._id), dish]));

  const menuSections = menus.map((menu) => {
    const items = relations
      .filter((relation) => String(relation.menuId) === String(menu._id))
      .map((relation) => dishById.get(String(relation.dishId)))
      .filter(Boolean)
      .map((dish: any) => `
        <article class="dish">
          <div>
            <h3>${escapeHtml(dish.name)}</h3>
            <p>${escapeHtml(dish.description || 'Sin descripción')}</p>
          </div>
          <strong>${escapeHtml(dish.price || '')}</strong>
        </article>
      `)
      .join('');

    return `
      <section>
        <h2>${escapeHtml(menu.name)}</h2>
        ${items || '<p class="empty">Este menú todavía no tiene platos asociados.</p>'}
      </section>
    `;
  }).join('');

  res.type('html').send(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(enterprise.name)} - Menú</title>
  <style>
    body { margin: 0; font-family: Arial, sans-serif; background: #fafafa; color: #202124; }
    header { background: #111827; color: #fff; padding: 32px 20px; }
    main { max-width: 760px; margin: 0 auto; padding: 24px 20px 40px; }
    h1, h2, h3, p { margin: 0; }
    header p { margin-top: 8px; color: #d1d5db; }
    section { margin-top: 24px; }
    .dish { display: flex; justify-content: space-between; gap: 16px; padding: 16px 0; border-bottom: 1px solid #e5e7eb; }
    .dish p, .empty { margin-top: 6px; color: #5f6368; line-height: 1.4; }
    strong { white-space: nowrap; }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(enterprise.name)}</h1>
    <p>${table ? `Mesa ${escapeHtml(table.name)}` : escapeHtml(enterprise.slogan || 'Menú disponible')}</p>
  </header>
  <main>
    ${menuSections || '<p class="empty">Esta empresa todavía no tiene menús publicados.</p>'}
  </main>
</body>
</html>`);
});
