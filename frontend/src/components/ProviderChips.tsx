import { Chip } from "@heroui/react";

export function ProviderChips() {
    return (
        <div className=" md:flex gap-2">
            <Chip variant="flat" color="primary">Cosmote</Chip>
            <Chip variant="flat" color="danger">Vodafone</Chip>
            <Chip variant="flat" color="warning">Nova</Chip>
            <Chip variant="flat" color="secondary">HCN</Chip>
            <Chip variant="flat" color="success">ΔΕΗ</Chip>
        </div>
    )
}