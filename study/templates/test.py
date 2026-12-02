from frappe.utils import nowdate

import frappe
import json

@frappe.whitelist()
def fucntion_material_request_(items): 
    items = json.load(items)
    dn = frappe.new_doc("Delivery Note")
    if items : 
        dn.posting_date = items[0].get("schedule_date")
    for x in items : 
        dn.append("items", {
                  "schedule_date": x.get("schedule_date"),
                  "item_code": x.get("item_code"),
                  "item_name": x.get("item_name"),
                  "uom": x.get("uom"),
                  "qty": x.get("qty"),
                  "warehouse": x.get("warehouse"),
        })



      