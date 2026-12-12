.PHONY: container docker-push

# REGISTRY setzt das Namenspräfix, VERSION den Tag. Sonst bleibt der Name
# lokal und der Tag ist latest.
IMAGE_TAG := $(if $(VERSION),$(VERSION),latest)
IMAGE_PREFIX := $(if $(REGISTRY),$(REGISTRY)/,)
IMAGE := $(IMAGE_PREFIX)steuer-fair-web:$(IMAGE_TAG)

container:
	docker build -t $(IMAGE) -f apps/web/Dockerfile .

docker-push: container
	docker push $(IMAGE)

run:
	docker run -p 3000:3000 --env-file apps/web/.env $(IMAGE)
