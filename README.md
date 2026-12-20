# AutoSalloni

Sistem per menaxhimin e nje sallonit te automjeteve, i destinuar per stafin. Projekt ne lenden Dizajni i Sistemit te Softuerit, Kolegji UBT.

Stafi mund te menaxhoje stokun e automjeteve, klientet dhe kontaktet me ta, shitjet me cash, kredi ose lizing, si dhe porosite ne servis.

## Teknologjite

- Backend: Node.js, Express
- Frontend: React (Vite), React Router
- Te dhenat: skedar JSON (`backend/storage/db.json`)

## Arkitektura

Projekti ndjek stilin **shtresor**: `presentation` -> `business` -> `data`. Cdo shtrese ka nga nje folder per secilin modul. Nje shtrese therret vetem shtresen poshte saj.

Modelet e projektimit qe perdoren:

- **Singleton** - `backend/src/shared/Database.js`
- **Factory** - `backend/src/business/inventory/VehicleFactory.js`
- **Strategy** - `backend/src/business/sales/payment/`
- **Observer** - `backend/src/shared/EventBus.js`



## Modulet dhe pergjegjesite

| Anetari | Moduli | Paketat / klasat |
|---|---|---|
| Aldi | Inventari | `presentation/inventory`, `business/inventory` (Vehicle, NewVehicle, UsedVehicle, VehicleFactory, InventoryService), `data/inventory` (VehicleRepository), `frontend/src/modules/inventory` |
| Blini | Klientet | `presentation/customers`, `business/customers` (Customer, CustomerService), `data/customers` (CustomerRepository, InteractionRepository), `frontend/src/modules/customers` |
| Blert | Shitjet | `presentation/sales`, `business/sales` (SalesService, PaymentStrategy, CashPayment, FinancingPayment, LeasingPayment), `data/sales` (SaleRepository), `frontend/src/modules/sales` |
| Geart | Servisi | `presentation/service`, `business/service` (ServiceOrder, ServiceOrderService), `data/service` (ServiceOrderRepository), `frontend/src/modules/service` |
| Te gjithe | E perbashket | `backend/src/shared` (Database, EventBus, auth), `frontend/src/components`, `frontend/src/pages`, `docs/` |

Si lidhen modulet:

- **Shitjet** perdor Inventarin (shenon automjetin si te shitur) dhe Klientet (kategoria e klientit per zbritjen).
- **Klientet** perdor Inventarin per test drive dhe degjon ngjarjet e shitjeve per te perditesuar blerjet.
- **Servisi** perdor Inventarin, Shitjet (a eshte automjeti ne garanci) dhe Klientet.


## API

| Metoda | Rruga | Pershkrimi |
|---|---|---|
| POST | `/api/auth/login` | kyqja |
| GET | `/api/vehicles` | lista e automjeteve (`?search=`, `?status=`) |
| POST | `/api/vehicles` | shto automjet |
| PATCH | `/api/vehicles/:id/reserve` | rezervo |
| PATCH | `/api/vehicles/:id/release` | liro rezervimin |
| GET | `/api/customers` | lista e klienteve |
| POST | `/api/customers/:id/interactions` | regjistro kontakt |
| POST | `/api/sales/offer` | llogarit oferten |
| POST | `/api/sales` | krijo shitje |
| PATCH | `/api/sales/:id/cancel` | anulo shitjen |
| GET | `/api/service-orders` | porosite e servisit |
| POST | `/api/service-orders` | porosi e re |
| PATCH | `/api/service-orders/:id/status` | ndrysho statusin |

Te gjitha rruget pervec `login` kerkojne header-in `Authorization: Bearer <token>`.
