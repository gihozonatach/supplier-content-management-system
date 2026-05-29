# SCMS ERD

The SupplyNet SCMS uses three core entities with the following relationships:
- Supplier 1 -> many Shipment
- Supplier 1 -> many Delivery
- Shipment 1 -> many Delivery

```mermaid
erDiagram
    SUPPLIER ||--o{ SHIPMENT : supplies
    SUPPLIER ||--o{ DELIVERY : provides
    SHIPMENT ||--o{ DELIVERY : contains

    SUPPLIER {
      string supplierCode PK
      string supplierName
      string telephone
      string address
      string email
    }

    SHIPMENT {
      int id PK
      string shipmentNumber
      date shipmentDate
      string shipmentStatus
      string destination
    }

    DELIVERY {
      int id PK
      string deliveryCode
      date deliveryDate
      int quantityDelivered
      string deliveryStatus
    }
```

This diagram is saved as part of the SCMS project for the National Practical Exam preparation.
